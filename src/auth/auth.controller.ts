import {
  Controller,
  Get,
  Query,
  Redirect,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { OneIdService } from '../oneid/oneid.service';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly oneIdService: OneIdService,
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Get('login')
  @Redirect()
  @ApiOperation({ summary: 'OneID login sahifasiga yo\'naltirish (id.egov.uz)' })
  login() {
    const state = Math.random().toString(36).slice(2);
    const url = this.oneIdService.buildAuthUrl(state);
    return { url };
  }

  @Get('callback')
  @ApiOperation({ summary: 'OneID OAuth2 callback — JWT token qaytaradi' })
  @ApiQuery({ name: 'code', required: true, description: 'OneID authorization code' })
  @ApiQuery({ name: 'state', required: false })
  @ApiOkResponse({
    schema: {
      properties: {
        access_token: { type: 'string' },
        token_type: { type: 'string', example: 'Bearer' },
      },
    },
  })
  async callback(@Query('code') code: string) {
    if (!code) throw new UnauthorizedException('Authorization code yo\'q');

    const accessToken = await this.oneIdService.exchangeCode(code);
    const userInfo = await this.oneIdService.getUserInfo(accessToken);
    const user = await this.usersService.upsertFromOneId(userInfo);
    const token = this.authService.generateToken(user);

    return { access_token: token, token_type: 'Bearer' };
  }
}
