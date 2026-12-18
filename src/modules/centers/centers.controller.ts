import { Body, Controller, Get, Post } from '@nestjs/common';
import { CentersService } from './centers.service.js';
import { CreateCenterDto } from './dto/create.center.dto.js';

@Controller('centers')
export class CentersController {
  constructor(private readonly centerService: CentersService) {}

  @Get()
  getCenters() {
    return this.centerService.getCenters();
  }

  @Post()
  createCenter(@Body() payload: CreateCenterDto) {
    return this.centerService.createCenter(payload);
  }
}
