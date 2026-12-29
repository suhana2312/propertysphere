'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { MapPin, CheckCircle2, ArrowLeft } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ListingDetail {
  id: string;
  unit_id: string;
  title: string;
  summary: string;
  asking_rent: string;
  asking_deposit: string;
  available_from: string;
  property_name: string;
  property_description: string;
  address_line1: string;
  locality: string;
  city: string;
  state: string;
  bedrooms: number;
  bathrooms: string;
  area_sqft: number;
  furnishing_status: string;
  availability_status: string;
  amenities: string[];
}

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [actionStatus, setActionStatus] = useState<string | null>(null);
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['listing-detail', params.id],
    queryFn: () => apiFetch<{ data: ListingDetail }>(`/listings/${params.id}`),
  });

  const submitInquiry = async () => {
    setActionStatus(null);
    try {
      await apiFetch('/inquiries', {
        method: 'POST',
        token,
        body: JSON.stringify({ listingId: params.id, message: inquiryMsg }),
      });
      setActionStatus('Inquiry submitted! A broker will follow up shortly.');
      setInquiryMsg('');
    } catch (err) {
      setActionStatus(`Error: ${(err as Error).message}`);
    }
  };

  if (isLoading) return <div className="p-8 max-w-5xl mx-auto">Loading listing...</div>;
  if (isError || !data?.data) {
    return (
      <div className="p-8 max-w-5xl mx-auto text-red-700">
        Failed to load listing: {(error as Error)?.message ?? 'Not found'}
      </div>
    );
  }

  const item = data.data;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link href="/search" className="inline-flex items-center gap-1.5 text-sm text-emerald-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Search
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{item.title}</h1>
              <p className="text-sm text-slate-600 flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4 text-emerald-600" />
                {item.address_line1}, {item.locality}, {item.city}, {item.state}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-slate-900">₹{item.asking_rent}/mo</p>
              <p className="text-xs text-slate-500">Deposit: ₹{item.asking_deposit}</p>
            </div>
          </div>

          <p className="text-sm text-slate-700">{item.summary}</p>
          <p className="text-sm text-slate-600">{item.property_description}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-sm">
            <div className="p-3 rounded-lg bg-slate-50 border">Bedrooms: <strong>{item.bedrooms}</strong></div>
            <div className="p-3 rounded-lg bg-slate-50 border">Bathrooms: <strong>{item.bathrooms}</strong></div>
            <div className="p-3 rounded-lg bg-slate-50 border">Area: <strong>{item.area_sqft} sq.ft</strong></div>
            <div className="p-3 rounded-lg bg-slate-50 border capitalize">Status: <strong>{item.availability_status}</strong></div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {item.amenities?.map((a) => (
              <span key={a} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs">
                <CheckCircle2 className="h-3.5 w-3.5" /> {a}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-semibold text-slate-900">Submit Inquiry</h2>
          {actionStatus && <p className="text-sm text-emerald-700">{actionStatus}</p>}
          <textarea
            rows={3}
            value={inquiryMsg}
            onChange={(e) => setInquiryMsg(e.target.value)}
            placeholder="Ask about move-in dates, parking, or schedule a site visit..."
            className="w-full p-3 rounded-lg border border-slate-300 text-sm"
          />
          <button
            type="button"
            onClick={submitInquiry}
            disabled={!inquiryMsg.trim() || !token}
            className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold disabled:opacity-50"
          >
            {token ? 'Send Inquiry' : 'Sign in to Inquire'}
          </button>
        </div>
      </div>
    </div>
  );
}
