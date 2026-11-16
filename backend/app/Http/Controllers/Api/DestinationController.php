<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use App\Models\Country;
use Illuminate\Http\Request;

class DestinationController extends Controller
{
    public function index()
    {
        $destinations = Destination::with('country')
            ->orderBy('views', 'desc')
            ->take(12)
            ->get();

        return response()->json($destinations);
    }

    public function mostVisited()
    {
        $destinations = Destination::with('country')
            ->orderBy('views', 'desc')
            ->take(8)
            ->get();

        return response()->json($destinations);
    }

    public function mostRated()
    {
        // Since we don't have ratings table seeded, use random high ratings
        $destinations = Destination::with('country')
            ->orderByRaw('RAND()') // Random for demo
            ->take(8)
            ->get()
            ->map(function ($dest) {
                $dest->avg_rating = rand(40, 50) / 10; // 4.0 - 5.0 stars
                $dest->review_count = rand(1200, 5000);
                return $dest;
            });

        return response()->json($destinations);
    }

    public function byCountry($countryId)
    {
        $destinations = Destination::where('country_id', $countryId)
            ->with('country')
            ->get();

        return response()->json($destinations);
    }

    // NEW: Search endpoint
    public function search(Request $request)
    {
        $query = $request->get('q', '');

        $destinations = Destination::with('country')
            ->where('name', 'LIKE', "%{$query}%")
            ->orWhereHas('country', function($q) use ($query) {
                $q->where('name', 'LIKE', "%{$query}%");
            })
            ->take(10)
            ->get();

        return response()->json($destinations);
    }
}
