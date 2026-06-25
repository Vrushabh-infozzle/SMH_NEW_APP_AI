export interface ProfileStats {
  streak: number;
  sessions: number;
  minutes: number;
  coins: number;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  membership: string;
  stats: ProfileStats;
}

/** Fields editable from the "Edit profile" form. */
export interface UpdateProfileInput {
  name: string;
  username: string;
  email: string;
  phone: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
