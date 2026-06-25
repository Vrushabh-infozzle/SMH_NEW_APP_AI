/** An AI guide companion the user can choose for their daily practice. */
export interface Guide {
  id: string;
  name: string;
  role: string;
  blurb: string;
  avatar: string;
}
