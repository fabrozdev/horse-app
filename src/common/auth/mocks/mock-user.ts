import { Role, User } from '@db';
import { SignInDto } from '../../../user/dto/create-user.dto';

const mockUser: User = {
  id: '',
  email: 'fabrizzio@gmail.com',
  password: '12345Aa!',
  createdAt: new Date(),
  firstName: 'Fabrizzio',
  lastName: 'Maya Lopez',
  role: Role.USER,
  emailVerified: false,
  refreshToken: '',
  resetToken: '',
  resetTokenExpiry: new Date(),
  verificationToken: '',
  profilePicture: '',
  bio: '',
  city: '',
  country: '',
};

const mockSignIn: SignInDto = {
  email: 'fabrizzio@gmail.com',
  password: '12345Aa!',
  firstName: 'Fabrizzio',
  lastName: 'Maya Lopez',
  role: Role.USER,
  profilePicture: '',
  bio: '',
  city: '',
  country: '',
};
export { mockUser, mockSignIn };
