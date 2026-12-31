// Capitals, extra spaces and dashes don't matter when typing the passcode.
export const cleanPasscode = (s) => s.normalize('NFKC').toLowerCase().replace(/[\s-]+/g, ' ').trim();
