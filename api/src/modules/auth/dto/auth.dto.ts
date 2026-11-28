export interface SignInDto {
  email: string;
  password: string;
}

export interface SignUpDto {
  email: string;
  password: string;
  displayName?: string;
  redirectTo?: string;
}

export interface GoogleSessionDto {
  accessToken: string;
  refreshToken?: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface UpsertProfileDto {
  firstName: string;
  lastName: string;
  displayName: string;
  phone?: string;
  profilePicBase64?: string;
  profilePicName?: string;
  profilePicMimeType?: string;
}
