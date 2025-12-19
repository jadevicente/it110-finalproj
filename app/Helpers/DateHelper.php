<?php

namespace App\Helpers;

use Carbon\Carbon;

/**
 * Date helper functions for the SpaceX Launch Tracker
 * 
 * This project assumes the current date is October 7, 2022 (Philippine time, UTC+8)
 * for demonstration and testing purposes.
 */
class DateHelper
{
    /**
     * Get the assumed current date (October 7, 2022, Philippine time)
     * Philippine time is UTC+8, so October 7, 2022 12:00:00 PHT = October 7, 2022 04:00:00 UTC
     * 
     * @return Carbon
     */
    public static function getCurrentDate(): Carbon
    {
        // October 7, 2022, 12:00:00 Philippine Time (UTC+8)
        // = October 7, 2022, 04:00:00 UTC
        return Carbon::parse('2022-10-07 04:00:00', 'UTC');
    }
}





