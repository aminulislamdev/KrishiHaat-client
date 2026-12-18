// The Express API always answers with this envelope,
// so every api function can unwrap .data the same way.
export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};
