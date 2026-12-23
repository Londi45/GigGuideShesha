/** The backend's pick-lists (its RefList enums), in the order they are offered. */
export type Option = readonly [value: number, label: string];

export const GENRES: Option[] = [
  [1, 'Amapiano'], [2, 'House'], [3, 'Gqom'], [4, 'Hip hop'], [5, 'R&B'], [6, 'Afrobeats'], [7, 'Kwaito'], [8, 'Jazz'],
  [9, 'Gospel'], [10, 'Rock'], [11, 'Pop'], [12, 'Electronic'], [13, 'Reggae'], [14, 'Mixed'], [15, 'Other'],
];

export const DRESS_CODES: Option[] = [[1, 'Casual'], [2, 'Smart casual'], [3, 'Formal'], [4, 'Themed'], [5, 'All white']];

export const AGES: Option[] = [[1, 'All ages'], [2, '16 and over'], [3, '18 and over'], [4, '21 and over']];

export const PROVINCES: Option[] = [
  [1, 'Eastern Cape'], [2, 'Free State'], [3, 'Gauteng'], [4, 'KwaZulu-Natal'], [5, 'Limpopo'],
  [6, 'Mpumalanga'], [7, 'Northern Cape'], [8, 'North West'], [9, 'Western Cape'],
];

export const STATUS = { draft: 1, published: 2, cancelled: 3, completed: 4 } as const;
export const ROLE = { owner: 1, staff: 2 } as const;
export const DISCOUNT = { percentage: 1, amount: 2 } as const;
export const DOOR = { checkIn: 1, checkOut: 2 } as const;
/** Shesha's Gender list */
export const GENDER = { male: 1, female: 2 } as const;
