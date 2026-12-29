'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { MapPin, List, Map as MapIcon, SlidersHorizontal, ArrowLeftRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface SearchHit {
  listing_id: string;
  property_id: string;
  property_name: string;
  city: string;
  locality: string;
  property_type: string;
  bedrooms: number;
  area_sqft: number;
  furnishing_status: string;
  asking_rent: string;
  distance_km: number | null;
}

interface SearchResponse {
  total: number;
  distance_method: string;
  results: SearchHit[];
  area_analytics: {
    matching_count: number;
    average_rent: string | null;
    min_rent: string | null;
    max_rent: string | null;
  };
}

export default function SearchPage() {
  const [city, setCity] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [minBedrooms, setMinBedrooms] = useState('');
  const [sortBy, setSortBy] = useState<'distance' | 'price_asc' | 'price_desc'>('price_asc');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const queryParams = new URLSearchParams();
  if (city) queryParams.set('city', city);
  if (maxRent) queryParams.set('maxRent', maxRent);
  if (minBedrooms) queryParams.set('minBedrooms', minBedrooms);
  queryParams.set('sortBy', sortBy);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['listings-search', city, maxRent, minBedrooms, sortBy],
    queryFn: () => apiFetch<SearchResponse>(`/search/listings?${queryParams.toString()}`),
  });

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-slate-950 text-white py-6 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              PropertySphere Discovery
            </Link>
            <h1 className="text-2xl font-bold">Geospatial &amp; Filtered Property Search</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 rounded-lg text-sm flex items-center gap-1.5 ${
                viewMode === 'list' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <List className="h-4 w-4" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-3 py-2 rounded-lg text-sm flex items-center gap-1.5 ${
                viewMode === 'map' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <MapIcon className="h-4 w-4" /> Map
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bengaluru, Mumbai"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Max Monthly Rent (INR)</label>
            <input
              type="number"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              placeholder="e.g. 75000"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Min Bedrooms</label>
            <select
              value={minBedrooms}
              onChange={(e) => setMinBedrooms(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="">Any</option>
              <option value="1">1+ BHK</option>
              <option value="2">2+ BHK</option>
              <option value="3">3+ BHK</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'distance' | 'price_asc' | 'price_desc')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="price_asc">Rent: Low to High</option>
              <option value="price_desc">Rent: High to Low</option>
              <option value="distance">Distance (Nearest)</option>
            </select>
          </div>
        </div>

        {data?.area_analytics && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-wrap gap-6 text-sm">
            <span className="flex items-center gap-1.5 font-medium text-emerald-900">
              <SlidersHorizontal className="h-4 w-4" />
              Matching Listings: <strong>{data.area_analytics.matching_count}</strong>
            </span>
            {data.area_analytics.average_rent && (
              <span className="text-emerald-800">
                Area Avg Rent: <strong>₹{data.area_analytics.average_rent}</strong>
              </span>
            )}
            {compareIds.length > 0 && (
              <span className="ml-auto flex items-center gap-1.5 text-slate-800 font-medium">
                <ArrowLeftRight className="h-4 w-4 text-emerald-600" />
                Comparing {compareIds.length}/3 properties
              </span>
            )}
          </div>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 bg-slate-200 animate-pulse rounded-xl" />
            ))}
          </div>
        )}

        {isError && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-sm">
            Unable to load live listings from backend API: {(error as Error).message}
          </div>
        )}

        {!isLoading && !isError && data?.results.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-600">
            No matching available properties found for the selected filters.
          </div>
        )}

        {!isLoading && !isError && data && data.results.length > 0 && (
          viewMode === 'map' ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">Interactive Map &amp; Marker Index</h2>
                <span className="text-xs text-slate-500">Method: {data.distance_method}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.results.map((hit) => (
                  <div key={hit.listing_id} className="p-4 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{hit.property_name}</p>
                      <p className="text-xs text-slate-600 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        {hit.locality}, {hit.city}
                      </p>
                    </div>
                    <Link
                      href={`/listings/${hit.listing_id}`}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      ₹{hit.asking_rent}/mo →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {data.results.map((hit) => (
                <div key={hit.listing_id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 capitalize">
                        {hit.property_type.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-slate-500">{hit.area_sqft} sq.ft</span>
                    </div>
                    <h2 className="font-semibold text-lg text-slate-900">{hit.property_name}</h2>
                    <p className="text-sm text-slate-600 flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {hit.locality}, {hit.city}
                    </p>
                    <p className="text-xs text-slate-500">
                      {hit.bedrooms} BHK • {hit.furnishing_status.replace('_', ' ')}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-lg font-bold text-slate-900">₹{hit.asking_rent}</p>
                      <p className="text-xs text-slate-500">per month</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(hit.listing_id)}
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 hover:bg-slate-100"
                      >
                        {compareIds.includes(hit.listing_id) ? 'Selected' : 'Compare'}
                      </button>
                      <Link
                        href={`/listings/${hit.listing_id}`}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
