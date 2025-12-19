/**
 * Date utility functions for the SpaceX Launch Tracker
 * 
 * This project assumes the current date is October 7, 2022 (Philippine time, UTC+8)
 * for demonstration and testing purposes.
 */

/**
 * Get the assumed current date (October 7, 2022, Philippine time)
 * Philippine time is UTC+8, so October 7, 2022 00:00:00 PHT = October 6, 2022 16:00:00 UTC
 * We'll use October 7, 2022 12:00:00 PHT = October 7, 2022 04:00:00 UTC for a reasonable time of day
 * 
 * @returns {Date} The assumed current date
 */
export function getCurrentDate() {
    // October 7, 2022, 12:00:00 Philippine Time (UTC+8)
    // = October 7, 2022, 04:00:00 UTC
    return new Date('2022-10-07T04:00:00Z');
}

/**
 * Check if a date is in the future relative to the assumed current date
 * @param {string|Date} date - The date to check
 * @returns {boolean} True if the date is in the future
 */
export function isFutureDate(date) {
    if (!date) return false;
    const checkDate = typeof date === 'string' ? new Date(date) : date;
    return checkDate > getCurrentDate();
}

/**
 * Check if a date is in the past relative to the assumed current date
 * @param {string|Date} date - The date to check
 * @returns {boolean} True if the date is in the past
 */
export function isPastDate(date) {
    if (!date) return false;
    const checkDate = typeof date === 'string' ? new Date(date) : date;
    return checkDate <= getCurrentDate();
}





