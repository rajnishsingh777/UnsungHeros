import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { heroService, commentService, voteService } from '../services/heroService';
import { useSelector } from 'react-redux';
import { FIELD_COLORS, FIELD_ICONS, REACTIONS } from '../utils/constants';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

export default function HeroProfile() {
  const { slug } = useParams();
  const { isAuthenticated } = useSelector(s => s.auth);
  const [hero, setHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [myReactions, setMyReactions] = useState([]);
  const [related, setRelated] = useState([]);
  const [activeSection, setActiveSection] = useState('bio');

  useEffect(() => {
    setLoading(true);
    heroService.getBySlug(slug)
      .then(r => {
        const h = r.data.data;
        setHero(h);
        heroService.incrementView(h._id).catch(() => {});
        commentService.getAll(h._id).then(r2 => setComments(r2.data.data.comments || [])).catch(() => {});
        heroService.getRelated(h._id).then(r3 => setRelated(r3.data.data || [])).catch(() => {});
        if (isAuthenticated) {
          voteService.getMyReactions(h._id).then(r4 => setMyReactions(r4.data.data || [])).catch(() => {});
        }
      })
      .catch(() => toast.error('Hero not found'))
      .finally(() => setLoading(false));
  }, [slug, isAuthenticated]);

  const handleReaction = async (type) => {
    if (!isAuthenticated) return toast.error('Please login to react');
    try {
      await voteService.react(hero._id, { reactionType: type });
      setMyReactions(prev => prev.includes(type) ? prev.filter(r => r !== type) : [...prev, type]);
      setHero(h => ({
        ...h,
        reactionCounts: {
          ...h.reactionCounts,
          [type]: h.reactionCounts[type] + (myReactions.includes(type) ? -1 : 1)
        }
      }));
    } catch { toast.error('Failed to react'); }
  };

  const handleComment = async () => {
    if (!newComment.trim()) return;
    if (!isAuthenticated) return toast.error('Please login to comment');
    try {
      const { data } = await commentService.create(hero._id, { text: newComment });
      setComments(prev => [data.data, ...prev]);
      setNewComment('');
      toast.success('Comment posted!');
    } catch { toast.error('Failed to post comment'); }
  };

  if (loading) return <Loader />;
  if (!hero) return <div className="text-center py-20"><h2 className="text-2xl">Hero not found</h2></div>;

  return (
    <div className="min-h-screen">
      {/* Banner */}
      <div className="relative h-72 sm:h-96 bg-gradient-to-br from-pink-500/20 via-purple-500/10 to-dark-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 z-10 max-w-6xl mx-auto">
          <div className="flex items-end gap-6">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-pink-500/30 to-purple-500/30 flex items-center justify-center text-5xl flex-shrink-0 overflow-hidden border-2 border-white/10">
              {hero.images?.portrait ? <img src={hero.images.portrait} alt={hero.name} className="w-full h-full object-cover" /> : FIELD_ICONS[hero.field] || '🌸'}
            </div>
            <div>
              <span className={`badge ${FIELD_COLORS[hero.field]} mb-2 inline-block`}>{hero.field}</span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold">{hero.name}</h1>
              <p className="text-gray-300 mt-1">{hero.birthYear}{hero.deathYear ? ` — ${hero.deathYear}` : ' — Present'} • {hero.country} • {hero.era}</p>
              {hero.tagline && <p className="text-pink-300 mt-2 text-lg italic">"{hero.tagline}"</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Main Content */}
          <div className="flex-1 space-y-10">
            {/* Reactions */}
            <div className="flex flex-wrap gap-3">
              {REACTIONS.map(r => (
                <motion.button key={r.type} whileTap={{ scale: 0.9 }}
                  onClick={() => handleReaction(r.type)}
                  className={`glass rounded-xl px-4 py-2 flex items-center gap-2 transition-all ${myReactions.includes(r.type) ? 'border-pink-500/50 bg-pink-500/10' : 'hover:bg-white/5'}`}
                >
                  <span className="text-xl">{r.emoji}</span>
                  <span className="text-sm font-semibold">{hero.reactionCounts?.[r.type] || 0}</span>
                  <span className="text-xs text-gray-400">{r.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Biography */}
            <section>
              <h2 className="font-display text-2xl font-bold mb-4">Biography</h2>
              <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: hero.biography }} />
            </section>

            {/* Achievements */}
            {hero.achievements?.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-bold mb-4">Achievements</h2>
                <div className="space-y-4">
                  {hero.achievements.map((a, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                      className="glass rounded-xl p-5 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center text-xl flex-shrink-0">🏆</div>
                      <div>
                        <h3 className="font-semibold text-white">{a.title}</h3>
                        {a.year && <span className="text-xs text-pink-400">{a.year}</span>}
                        {a.description && <p className="text-sm text-gray-400 mt-1">{a.description}</p>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Quotes */}
            {hero.quotes?.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-bold mb-4">Quotes</h2>
                <div className="space-y-4">
                  {hero.quotes.map((q, i) => (
                    <div key={i} className="glass rounded-xl p-6 border-l-4 border-pink-500">
                      <blockquote className="text-lg text-gray-200 italic">"{q.text}"</blockquote>
                      {q.source && <cite className="text-sm text-gray-400 mt-2 block">— {q.source}</cite>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Fun Facts */}
            {hero.funFacts?.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-bold mb-4">Did You Know? 🤔</h2>
                <div className="glass rounded-xl p-6 space-y-3">
                  {hero.funFacts.map((f, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="text-pink-400 mt-0.5">✦</span>
                      <p className="text-gray-300">{f}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Life Timeline */}
            {hero.lifeTimeline?.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-bold mb-4">Life Timeline</h2>
                <div className="flex gap-4 overflow-x-auto pb-4">
                  {hero.lifeTimeline.map((e, i) => (
                    <div key={i} className="glass rounded-xl p-4 min-w-[200px] flex-shrink-0">
                      <span className="text-lg font-bold text-pink-400">{e.year}</span>
                      <p className="text-sm text-gray-300 mt-1">{e.event}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Comments */}
            <section>
              <h2 className="font-display text-2xl font-bold mb-4">Comments ({comments.length})</h2>
              <div className="mb-6">
                <textarea value={newComment} onChange={e => setNewComment(e.target.value)}
                  placeholder={isAuthenticated ? "Share your thoughts..." : "Login to comment..."}
                  className="input-field min-h-[80px] resize-none" rows={3} />
                <button onClick={handleComment} className="btn-primary mt-2 text-sm !px-4 !py-2"
                  disabled={!isAuthenticated || !newComment.trim()}>Post Comment</button>
              </div>
              <div className="space-y-4">
                {comments.map(c => (
                  <div key={c._id} className="glass rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-xs font-bold">
                        {c.author?.username?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span className="text-sm font-semibold">{c.author?.username || 'Anonymous'}</span>
                      <span className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-300">{c.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:w-72 flex-shrink-0 space-y-6">
            {/* Key Info */}
            <div className="glass rounded-2xl p-6 sticky top-24">
              <h3 className="font-semibold text-white mb-4">Key Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-400">Born</span><span>{hero.birthYear}</span></div>
                {hero.deathYear && <div className="flex justify-between"><span className="text-gray-400">Died</span><span>{hero.deathYear}</span></div>}
                <div className="flex justify-between"><span className="text-gray-400">Country</span><span>{hero.country}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Field</span><span>{hero.field}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Era</span><span>{hero.era}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Views</span><span>{hero.viewCount || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Votes</span><span>{hero.voteCount || 0}</span></div>
              </div>
              {/* Tags */}
              {hero.tags?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <h4 className="text-xs text-gray-400 uppercase tracking-wider mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-1">
                    {hero.tags.map(t => <span key={t} className="badge bg-white/5 text-gray-300 text-[10px]">{t}</span>)}
                  </div>
                </div>
              )}
            </div>

            {/* Related Heroes */}
            {related.length > 0 && (
              <div className="glass rounded-2xl p-6">
                <h3 className="font-semibold text-white mb-4">Related Heroes</h3>
                <div className="space-y-3">
                  {related.map(r => (
                    <Link key={r._id} to={`/hero/${r.slug}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition group">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center text-lg flex-shrink-0">
                        {FIELD_ICONS[r.field] || '🌸'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white group-hover:text-pink-400 transition truncate">{r.name}</p>
                        <p className="text-[11px] text-gray-400">{r.field} • {r.country}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
