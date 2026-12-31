---
to: src/<%= files %>/<%= files %>.controller.ts
---
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  InfinityPaginationResponse,
  InfinityPaginationResponseDto,
} from '../utils/dto/infinity-pagination-response.dto';
import { PaginationQueryDto } from '../utils/dto/pagination-query.dto';
import { infinityPagination } from '../utils/infinity-pagination';
import { Create<%= name %>Dto } from './dto/create-<%= file %>.dto';
import { <%= name %>Response } from './dto/<%= file %>-response.dto';
import { Update<%= name %>Dto } from './dto/update-<%= file %>.dto';
import { <%= plural %>Service } from './<%= files %>.service';

@ApiTags('<%= plural %>')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({ path: '<%= files %>', version: '1' })
export class <%= plural %>Controller {
  constructor(private readonly service: <%= plural %>Service) {}

  @Post()
  @ApiCreatedResponse({ type: <%= name %>Response })
  async create(@Body() dto: Create<%= name %>Dto): Promise<<%= name %>Response> {
    return <%= name %>Response.from(await this.service.create(dto));
  }

  @Get()
  @ApiOkResponse({ type: InfinityPaginationResponse(<%= name %>Response) })
  async findPage(@Query() query: PaginationQueryDto): Promise<InfinityPaginationResponseDto<<%= name %>Response>> {
    const rows = await this.service.findPage(query);
    return infinityPagination(rows.map(<%= name %>Response.from), query);
  }

  @Get(':id')
  @ApiOkResponse({ type: <%= name %>Response })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<<%= name %>Response> {
    return <%= name %>Response.from(await this.service.findOne(id));
  }

  @Patch(':id')
  @ApiOkResponse({ type: <%= name %>Response })
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: Update<%= name %>Dto): Promise<<%= name %>Response> {
    return <%= name %>Response.from(await this.service.update(id, dto));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.service.remove(id);
  }
}
