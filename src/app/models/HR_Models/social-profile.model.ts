export interface SocialProfileRequest {
  userId ? : number,
  about ? : string
}

export interface SocialProfileResponse {
  id ? : number,
  userId ? : number,
  about ? : string
}

export interface HobbiesRequest{
  userId ? : number,
  hobby ? : string
}

export interface HobbiesResponse{
  id ? : number,
  userId ? : number,
  hobby ? : string
}