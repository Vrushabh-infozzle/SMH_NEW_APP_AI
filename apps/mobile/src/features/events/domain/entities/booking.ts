/** One line in the booking summary (label + amount). */
export interface BookingFee {
  label: string;
  amount: number;
}

/** The server's acknowledgement of a reserved event place. */
export interface Booking {
  id: string;
  eventId: string;
  eventTitle: string;
  date: string;
  image: string;
  /** Base ticket price. */
  ticketPrice: number;
  /** Service / platform / deposit lines added on top of the ticket. */
  fees: BookingFee[];
  /** Grand total (ticket + fees) the user was charged. */
  total: number;
  /** Booking lifecycle status (always "confirmed" from the mock). */
  status: string;
}
