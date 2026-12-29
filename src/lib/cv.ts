/** The largest CV taken. */
export const CV_MOST = 5 * 1024 * 1024;
/** A hosting service takes about 4.5 MB in one request, so a larger CV is sent in two pieces. */
export const CV_PIECE = CV_MOST / 2;
export const CV_DIRECT = 4 * 1024 * 1024;
