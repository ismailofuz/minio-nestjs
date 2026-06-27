import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { OneIdUserInfo } from '../users/users.service';

@Injectable()
export class OneIdService {
  private readonly baseUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = config.get<string>('ONEID_BASE_URL', 'https://sso.egov.uz');
    this.clientId = config.getOrThrow<string>('ONEID_CLIENT_ID');
    this.clientSecret = config.getOrThrow<string>('ONEID_CLIENT_SECRET');
    this.redirectUri = config.getOrThrow<string>('ONEID_REDIRECT_URI');
  }

  buildAuthUrl(state: string): string {
    const params = new URLSearchParams({
      scope: 'myportal',
      state,
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
    });
    return `${this.baseUrl}/sso/oauth/Authorization.do?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<string> {
    const { data } = await axios.post<{ access_token: string }>(
      `${this.baseUrl}/sso/oauth/Authorization.do`,
      new URLSearchParams({
        grant_type: 'one_authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        redirect_uri: this.redirectUri,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );
    return data.access_token;
  }

  async getUserInfo(accessToken: string): Promise<OneIdUserInfo> {
    const { data } = await axios.post<OneIdUserInfo>(
      `${this.baseUrl}/sso/oauth/Authorization.do`,
      new URLSearchParams({
        grant_type: 'one_access_token_identify',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        access_token: accessToken,
        scope: 'myportal',
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );
    return data;
  }
}
