import { useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { nominationService } from '../services/heroService';
import { FIELDS } from '../utils/constants';
import toast from 'react-hot-toast';

const COUNTRIES = ['United States','United Kingdom','India','France','Germany','China','Japan','Kenya','Nigeria','Mexico','Brazil','Australia','South Africa','Italy','Poland','Austria','Iran','Sri Lanka','Ireland','Liberia','Guatemala','Jamaica','Russia'];

export default function Nominate() {
  const { isAuthenticated } = useSelector(s => s.auth);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ heroName: '', birthYear: '', country: '', field: '', whyUnsung: '', sources: '' });
  const [submitted, setSubmitted] = useState(false);

  const progress = [form.heroName, form.birthYear, form.country, form.field, form.whyUnsung].filter(Boolean).length / 5 * 100;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error('Please login to nominate');
    if (form.whyUnsung.length < 100) return toast.error('Justification must be at least 100 characters');
    try {
      await nominationService.create({
        ...form,
        birthYear: Number(form.birthYear),
        sources: form.sources.split('\n').filter(Boolean),
      });
      setSubmitted(true);
      toast.success('Nomination submitted! 🌸');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="glass rounded-3xl p-12 text-center max-w-md">
          <span className="text-7xl block mb-4">🎉</span>
          <h2 className="font-display text-3xl font-bold gradient-text">Thank You!</h2>
          <p className="text-gray-300 mt-4">Your nomination has been submitted and will be reviewed by our moderators.</p>
          <button onClick={() => { setSubmitted(false); setForm({ heroName: '', birthYear: '', country: '', field: '', whyUnsung: '', sources: '' }); setStep(1); }}
            className="btn-primary mt-8">Nominate Another Hero</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl font-bold"><span className="gradient-text">Nominate</span> a Hero</h1>
          <p className="text-gray-400 mt-2">Know a woman who changed the world but never got recognized? Tell us about her.</p>
        </div>

        {/* Progress */}
        <div className="max-w-xl mx-auto mb-8">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-pink-500 to-amber-500 rounded-full"
              animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
          </div>
          <p className="text-xs text-gray-400 mt-2 text-right">{Math.round(progress)}% complete</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Form */}
          <div className="flex-1">
            <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 space-y-6">
              {/* Steps */}
              <div className="flex gap-2 mb-4">
                {[1, 2, 3].map(s => (
                  <button type="button" key={s} onClick={() => setStep(s)}
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition ${step === s ? 'bg-pink-500/20 text-pink-300' : 'text-gray-500 hover:text-gray-300'}`}>
                    Step {s}
                  </button>
                ))}
              </div>

              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-bold">Basic Info</h3>
                  <div><label className="text-sm text-gray-400 block mb-1">Name *</label>
                    <input value={form.heroName} onChange={e => setForm({ ...form, heroName: e.target.value })} className="input-field" placeholder="Full name" required /></div>
                  <div><label className="text-sm text-gray-400 block mb-1">Birth Year</label>
                    <input type="number" value={form.birthYear} onChange={e => setForm({ ...form, birthYear: e.target.value })} className="input-field" placeholder="e.g. 1900" /></div>
                  <div><label className="text-sm text-gray-400 block mb-1">Country</label>
                    <select value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} className="input-field">
                      <option value="">Select country</option>
                      {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select></div>
                  <div><label className="text-sm text-gray-400 block mb-1">Field</label>
                    <select value={form.field} onChange={e => setForm({ ...form, field: e.target.value })} className="input-field">
                      <option value="">Select field</option>
                      {FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                    </select></div>
                  <button type="button" onClick={() => setStep(2)} className="btn-primary w-full">Next →</button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-bold">Her Story</h3>
                  <div><label className="text-sm text-gray-400 block mb-1">Why is she unsung? * (min 100 chars)</label>
                    <textarea value={form.whyUnsung} onChange={e => setForm({ ...form, whyUnsung: e.target.value })}
                      className="input-field min-h-[200px] resize-none" placeholder="Tell us why this woman deserves recognition..." required />
                    <span className={`text-xs mt-1 block ${form.whyUnsung.length >= 100 ? 'text-green-400' : 'text-gray-500'}`}>
                      {form.whyUnsung.length}/100 characters minimum
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
                    <button type="button" onClick={() => setStep(3)} className="btn-primary flex-1">Next →</button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-bold">Sources & Submit</h3>
                  <div><label className="text-sm text-gray-400 block mb-1">Source URLs (one per line)</label>
                    <textarea value={form.sources} onChange={e => setForm({ ...form, sources: e.target.value })}
                      className="input-field min-h-[100px] resize-none" placeholder="https://en.wikipedia.org/wiki/..." />
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(2)} className="btn-secondary flex-1">← Back</button>
                    <button type="submit" className="btn-primary flex-1">Submit Nomination 🌸</button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Live Preview */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="glass rounded-2xl p-6 sticky top-24">
              <h3 className="text-sm text-gray-400 uppercase tracking-wider mb-4">Preview</h3>
              <div className="rounded-xl overflow-hidden bg-dark-900/50 p-4">
                <div className="h-24 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-lg flex items-center justify-center text-4xl mb-3">🌸</div>
                <h4 className="font-display font-bold text-lg">{form.heroName || 'Hero Name'}</h4>
                <p className="text-xs text-gray-400 mt-1">
                  {form.birthYear || '???'} • {form.country || 'Country'} • {form.field || 'Field'}
                </p>
                <p className="text-sm text-gray-300 mt-3 line-clamp-4">{form.whyUnsung || 'Why is she unsung? Tell her story...'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
