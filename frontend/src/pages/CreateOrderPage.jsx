import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  ScanLine,
  FileText,
  ArrowRight,
  Check,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { ordersApi } from '../api/services';
import { useAppData } from '../context/AppDataContext';
import realMilling from '../assets/real-milling.jpg';

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const { addOrder } = useAppData();

  const [form, setForm] = useState({
    title: 'Aluminium Housing Components',
    material: 'Aluminium 6061-T6',
    quantity: 5000,
    deadlineDays: 15,
    location: 'Pune, India',
    tolerance: '±0.02 mm',
  });
  const [file, setFile] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    if (picked) setFile(picked);
  };

  const handleExtract = async () => {
    setExtracting(true);
    const { data } = await ordersApi.extractSpecs({
      ...form,
      fileName: file?.name || 'AL-6061-Drawing-Rev3.pdf',
    });
    setExtracted(data);
    setExtracting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const specs =
      extracted ||
      (
        await ordersApi.extractSpecs({
          ...form,
          fileName: file?.name || 'Requirement-Sheet.pdf',
        })
      ).data;

    const { data } = await ordersApi.create({
      title: form.title,
      material: form.material,
      process: specs.processes.join(' & '),
      quantity: Number(form.quantity),
      deadlineDays: Number(form.deadlineDays),
      location: form.location,
      tolerance: form.tolerance,
      estimatedCost: specs.estimatedTotalCost,
      drawingFile: file?.name || 'Requirement-Sheet.pdf',
    });

    addOrder(data);
    setSubmitting(false);
    navigate('/business');
  };

  return (
    <DashboardLayout
      title="New Manufacturing Order"
      subtitle="Submit part details and drawings to extract machine requirements"
      actions={
        <Link to="/business" className="btn-outline-dark py-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
      }
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 card-editorial p-6 sm:p-8 space-y-5"
        >
          <div className="border-b border-vx-border pb-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-vx-bronze font-medium">
              Step 01 · Requirement Sheet
            </p>
            <h2 className="font-display text-2xl font-semibold mt-1">
              Order Specifications
            </h2>
          </div>

          <div>
            <label className="label-editorial">Part / Order Title</label>
            <input
              required
              value={form.title}
              onChange={update('title')}
              className="input-editorial"
              placeholder="e.g. Aluminium Housing Components"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-editorial">Material Grade</label>
              <select
                value={form.material}
                onChange={update('material')}
                className="input-editorial"
              >
                <option>Aluminium 6061-T6</option>
                <option>Aluminium 7075</option>
                <option>Stainless Steel 304</option>
                <option>Mild Steel EN8</option>
                <option>Brass C360</option>
              </select>
            </div>
            <div>
              <label className="label-editorial">Tolerance</label>
              <select
                value={form.tolerance}
                onChange={update('tolerance')}
                className="input-editorial"
              >
                <option>±0.01 mm</option>
                <option>±0.02 mm</option>
                <option>±0.05 mm</option>
                <option>±0.10 mm</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label-editorial">Quantity</label>
              <input
                type="number"
                required
                min="10"
                value={form.quantity}
                onChange={update('quantity')}
                className="input-editorial tabular"
              />
            </div>
            <div>
              <label className="label-editorial">Deadline (Days)</label>
              <input
                type="number"
                required
                min="2"
                value={form.deadlineDays}
                onChange={update('deadlineDays')}
                className="input-editorial tabular"
              />
            </div>
            <div>
              <label className="label-editorial">Delivery City</label>
              <input
                required
                value={form.location}
                onChange={update('location')}
                className="input-editorial"
              />
            </div>
          </div>

          <div>
            <label className="label-editorial">Technical Drawing</label>
            <label className="flex flex-col items-center justify-center rounded-lg border border-dashed border-vx-border bg-vx-card/55 px-6 py-7 text-center cursor-pointer transition-all duration-200 hover:border-vx-bronze hover:bg-vx-card">
              <input
                type="file"
                accept=".pdf,.dxf,.step,.stp,.png,.jpg"
                onChange={handleFileChange}
                className="hidden"
              />
              {file ? (
                <FileText className="h-5 w-5 text-vx-bronze mb-2" />
              ) : (
                <UploadCloud className="h-5 w-5 text-vx-bronze mb-2" />
              )}
              {file ? (
                <>
                  <p className="text-sm font-medium text-vx-ink">{file.name}</p>
                  <p className="text-[11px] text-vx-muted mt-1 tabular">
                    {(file.size / 1024).toFixed(1)} KB — Click to replace
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-vx-ink">
                    Attach PDF, DXF, STEP, or image drawing
                  </p>
                  <p className="text-[11px] text-vx-muted mt-1">
                    Optional — extraction also runs from the fields above
                  </p>
                </>
              )}
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleExtract}
              disabled={extracting}
              className="btn-espresso"
            >
              {extracting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ScanLine className="h-4 w-4 text-vx-brass" />
              )}
              {extracting ? 'Reading Drawing…' : 'Extract Specs'}
            </button>

            <button type="submit" disabled={submitting} className="btn-bronze">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Submit Order
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Extracted Spec Sheet with Compact Editorial Thumbnail */}
        <div className="lg:col-span-5 overflow-hidden rounded-xl bg-vx-espresso text-vx-ink border border-vx-border shadow-editorial animate-fade-up stagger-2">
          <div className="h-28 overflow-hidden relative group">
            <img
              src={realMilling}
              alt="Precision CNC milling operation"
              className="h-full w-full object-cover brightness-75 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-vx-espresso via-vx-espresso/30 to-transparent" />
            <p className="absolute bottom-3 left-6 text-[10px] uppercase tracking-[0.18em] text-vx-brass font-semibold">
              Step 02 · Extracted Sheet
            </p>
          </div>

          <div className="p-6">
            <h3 className="font-display text-2xl font-semibold">
              Specification Output
            </h3>

            {!extracted ? (
              <div className="py-10 border-t border-vx-ink/10 mt-4">
                <p className="text-sm text-vx-ink/70 leading-relaxed">
                  Select <strong className="text-vx-ink">Extract Specs</strong> to
                  preview detected material, dimensions, processes, required
                  machines, and indicative unit pricing.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-5 animate-fade-in">
                <div className="flex items-center justify-between border-y border-vx-ink/12 py-3 text-xs">
                  <span className="inline-flex items-center gap-2 text-vx-brass">
                    <Check className="h-3.5 w-3.5" />
                    Extraction Confidence
                  </span>
                  <span className="font-display text-lg tabular">
                    {extracted.confidence}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-vx-ink/50 uppercase tracking-[0.12em] text-[10px]">
                      Material
                    </p>
                    <p className="font-medium mt-1">{extracted.material}</p>
                  </div>
                  <div>
                    <p className="text-vx-ink/50 uppercase tracking-[0.12em] text-[10px]">
                      Dimensions
                    </p>
                    <p className="font-medium mt-1 tabular">{extracted.dimensions}</p>
                  </div>
                  <div>
                    <p className="text-vx-ink/50 uppercase tracking-[0.12em] text-[10px]">
                      Tolerance
                    </p>
                    <p className="font-medium mt-1 tabular">{extracted.tolerance}</p>
                  </div>
                  <div>
                    <p className="text-vx-ink/50 uppercase tracking-[0.12em] text-[10px]">
                      Lead Time
                    </p>
                    <p className="font-medium mt-1 tabular">
                      {extracted.estimatedLeadDays} days
                    </p>
                  </div>
                </div>

                <div className="text-xs border-t border-vx-ink/12 pt-4 space-y-2">
                  <p className="text-vx-ink/50 uppercase tracking-[0.12em] text-[10px]">
                    Processes & Machines
                  </p>
                  <p className="text-vx-ink/90">
                    {extracted.processes.join(' · ')}
                  </p>
                  <p className="text-vx-brass text-[11px]">
                    {extracted.requiredMachines.join(' / ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-vx-ink/12 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-vx-ink/50">
                      Indicative Estimate
                    </p>
                    <p className="font-display text-2xl font-semibold text-vx-brass tabular mt-0.5">
                      ₹{extracted.estimatedTotalCost.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className="text-xs text-vx-ink/65 tabular">
                    ₹{extracted.estimatedUnitCost} / unit
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
