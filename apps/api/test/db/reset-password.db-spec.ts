import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { DataSource } from 'typeorm';
import { SessionEntity } from '../../src/session/infrastructure/persistence/relational/entities/session.entity';
import { UserEntity } from '../../src/users/infrastructure/persistence/relational/entities/user.entity';
import { UsersRelationalRepository } from '../../src/users/infrastructure/persistence/relational/repositories/user.repository';
import { createTempDatabase } from './temp-database';

describe('Password reset', () => {
  let db: DataSource;
  let drop: () => Promise<void>;
  let repository: UsersRelationalRepository;

  const add = async (email: string) => {
    const user = await db
      .getRepository(UserEntity)
      .save({ email, password: 'old', provider: 'email' });
    await db.getRepository(SessionEntity).save({ user, hash: 'h' });
    return user.id;
  };
  const state = async (id: number) => ({
    password: (await db.getRepository(UserEntity).findOneByOrFail({ id }))
      .password,
    sessions: await db.getRepository(SessionEntity).countBy({ user: { id } }),
  });

  beforeAll(async () => {
    const temp = await createTempDatabase();
    db = temp.dataSource;
    drop = temp.drop;
    await db.runMigrations();
    repository = new UsersRelationalRepository(db.getRepository(UserEntity));
  });

  afterAll(async () => {
    await drop();
  });

  it('should change the password and close only this user’s sessions', async () => {
    const [id, other] = [
      await add('a@example.com'),
      await add('b@example.com'),
    ];
    await repository.resetPassword(id, 'new');
    expect(await state(id)).toEqual({ password: 'new', sessions: 0 });
    expect(await state(other)).toEqual({ password: 'old', sessions: 1 });
  });

  it('should keep the old password when sessions cannot be closed', async () => {
    const id = await add('c@example.com');
    await db.query(`
      CREATE FUNCTION refuse() RETURNS trigger LANGUAGE plpgsql
        AS $$ BEGIN RAISE EXCEPTION 'refused'; END $$;
      CREATE TRIGGER refuse BEFORE UPDATE ON session
        FOR EACH ROW EXECUTE FUNCTION refuse();`);
    await expect(repository.resetPassword(id, 'new')).rejects.toThrow(
      'refused',
    );
    expect(await state(id)).toEqual({ password: 'old', sessions: 1 });
  });
});
