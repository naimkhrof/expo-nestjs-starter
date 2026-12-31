const TYPES = {
  string: {
    ts: 'string',
    column: 'String',
    api: 'String',
    checks: ['IsString()'],
  },
  int: { ts: 'number', column: "'int'", api: 'Number', checks: ['IsInt()'] },
  boolean: {
    ts: 'boolean',
    column: 'Boolean',
    api: 'Boolean',
    checks: ['IsBoolean()'],
  },
  datetime: {
    ts: 'Date',
    column: "'timestamptz'",
    api: 'Date',
    checks: ['Type(() => Date)', 'IsDate()'],
  },
};
const RESERVED = ['id', 'createdAt', 'updatedAt'];

const parseField = (text) => {
  const match = /^([a-z][A-Za-z0-9]*):([a-z]+)(\?)?$/.exec(text.trim());
  const type = match && Object.hasOwn(TYPES, match[2]) && TYPES[match[2]];
  if (!type) {
    throw new Error(
      `Champ illisible : « ${text} ». Attendu nom:type ou nom:type?, type parmi ${Object.keys(TYPES).join(', ')}.`,
    );
  }
  const [, name, kind, optional] = match;
  if (RESERVED.includes(name)) {
    throw new Error(`« ${name} » est déjà géré par le module.`);
  }
  const nullable = Boolean(optional);
  const checks = [...type.checks];
  if (nullable) checks.unshift('IsOptional()');
  else if (kind === 'string') checks.push('IsNotEmpty()');
  return { name, ...type, nullable, checks };
};

module.exports = {
  params: ({ args, h }) => {
    if (!/^[A-Z][A-Za-z0-9]*$/.test(args.name ?? '')) {
      throw new Error('--name attendu : singulier, en PascalCase (Project).');
    }
    if (typeof args.fields !== 'string' || !args.fields.trim()) {
      throw new Error(
        '--fields attendu, par exemple "name:string,note:string?".',
      );
    }
    const fields = args.fields.split(',').map(parseField);
    if (new Set(fields.map(({ name }) => name)).size !== fields.length) {
      throw new Error('Un champ est donné deux fois.');
    }
    const plural = h.inflection.pluralize(args.name);
    const kebab = (text) =>
      h.inflection.transform(text, ['underscore', 'dasherize']);
    const checks = fields.flatMap((field) =>
      field.checks.map((check) => check.split('(')[0]),
    );
    return {
      name: args.name,
      plural,
      one: h.inflection.camelize(args.name, true),
      file: kebab(args.name),
      files: kebab(plural),
      table: h.inflection.underscore(args.name),
      fields,
      validators: [...new Set(checks)].filter((check) => check !== 'Type').sort(),
      hasDate: checks.includes('Type'),
    };
  },
};
