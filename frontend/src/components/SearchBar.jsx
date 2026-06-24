import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Search, Package, BookOpen, Wrench, Truck, X, Loader } from 'lucide-react';

const ETAT_COLOR = {
  neuf: '#2e7d52', bon_etat: '#1d5fa8',
  use: '#b45309', en_panne: '#c0392b', hors_service: '#5a6a8a',
};

const ETAT_LABEL = {
  neuf: 'Neuf', bon_etat: 'Bon état', use: 'Usé',
  en_panne: 'En panne', hors_service: 'Hors service',
};

const STATUT_COLOR = {
  en_cours: '#b45309', retourne: '#2e7d52', en_retard: '#c0392b',
  en_attente: '#b45309', repare: '#2e7d52',
};

// Hook debounce
const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 350);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  // Fermer si clic extérieur
  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Raccourci clavier Ctrl+K
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  // Recherche avec debounce
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults(null);
      setOpen(false);
      return;
    }
    const doSearch = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(debouncedQuery)}`);
        setResults(res.data);
        setOpen(true);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    };
    doSearch();
  }, [debouncedQuery]);

  const handleNavigate = (path) => {
    navigate(path);
    setOpen(false);
    setQuery('');
    setResults(null);
  };

  const hasResults = results && results.total > 0;

  return (
    <div ref={wrapperRef} style={{ position: 'relative', flex: 1, maxWidth: 480 }}>

      {/* Input */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        background: 'var(--surface-2)',
        border: '1.5px solid var(--border)',
        borderRadius: 8, padding: '0.4rem 0.75rem',
        transition: 'border-color 0.18s, box-shadow 0.18s',
        ...(open ? {
          borderColor: 'var(--marine)',
          boxShadow: '0 0 0 3px rgba(26,39,68,0.08)',
        } : {})
      }}>
        {loading
          ? <Loader size={15} color="var(--text-muted)" style={{ animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
          : <Search size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        }
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => results && setOpen(true)}
          placeholder="Rechercher... (Ctrl+K)"
          style={{
            flex: 1, border: 'none', background: 'transparent',
            outline: 'none', fontSize: '0.875rem',
            color: 'var(--text-primary)',
          }}
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setResults(null); setOpen(false); }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-muted)', padding: 2, display: 'flex',
            }}
          >
            <X size={13} />
          </button>
        )}
        <kbd style={{
          fontSize: '0.65rem', color: 'var(--text-muted)',
          background: 'var(--border)', borderRadius: 4,
          padding: '1px 5px', fontFamily: 'monospace',
          flexShrink: 0,
        }}>
          esc
        </kbd>
      </div>

      {/* Dropdown résultats */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)',
          left: 0, right: 0, zIndex: 300,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          boxShadow: '0 8px 24px rgba(26,39,68,0.14)',
          maxHeight: 420, overflowY: 'auto',
          animation: 'slideUp 0.15s ease',
        }}>

          {/* Aucun résultat */}
          {!hasResults && !loading && (
            <div style={{
              padding: '2rem', textAlign: 'center',
              color: 'var(--text-muted)', fontSize: '0.875rem',
            }}>
              <Search size={28} style={{ marginBottom: '0.5rem', opacity: 0.3 }} />
              <p>Aucun résultat pour « {query} »</p>
            </div>
          )}

          {/* Matériels */}
          {results?.materiels?.length > 0 && (
            <Section
              title="Matériels"
              icon={<Package size={13} />}
              count={results.materiels.length}
            >
              {results.materiels.map(m => (
                <ResultItem
                  key={m.id}
                  onClick={() => handleNavigate('/materiels')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <code style={{
                      fontSize: '0.75rem', background: 'var(--surface-2)',
                      padding: '1px 6px', borderRadius: 4,
                      color: 'var(--marine)', border: '1px solid var(--border)',
                      flexShrink: 0,
                    }}>
                      {m.reference}
                    </code>
                    <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{m.nom}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: 4, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {m.domaine} · {m.categorie}
                    </span>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 600,
                      color: ETAT_COLOR[m.etat] || '#666',
                      background: `${ETAT_COLOR[m.etat]}18`,
                      padding: '1px 7px', borderRadius: 10,
                    }}>
                      {ETAT_LABEL[m.etat] || m.etat}
                    </span>
                    <span style={{
                      fontSize: '0.72rem',
                      color: m.quantite <= m.quantite_min ? '#c0392b' : 'var(--text-muted)',
                      fontWeight: m.quantite <= m.quantite_min ? 700 : 400,
                    }}>
                      Qté : {m.quantite}
                    </span>
                  </div>
                </ResultItem>
              ))}
            </Section>
          )}

          {/* Emprunts */}
          {results?.emprunts?.length > 0 && (
            <Section
              title="Emprunts"
              icon={<BookOpen size={13} />}
              count={results.emprunts.length}
            >
              {results.emprunts.map(e => (
                <ResultItem
                  key={e.id}
                  onClick={() => handleNavigate('/emprunts')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{e.nom}</span>
                    <code style={{
                      fontSize: '0.72rem', background: 'var(--surface-2)',
                      padding: '1px 5px', borderRadius: 4,
                      color: 'var(--marine)', border: '1px solid var(--border)',
                    }}>
                      {e.reference}
                    </code>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: 4, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {e.emprunteur}
                    </span>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 600,
                      color: STATUT_COLOR[e.statut] || '#666',
                      background: `${STATUT_COLOR[e.statut]}18`,
                      padding: '1px 7px', borderRadius: 10,
                    }}>
                      {e.statut}
                    </span>
                  </div>
                </ResultItem>
              ))}
            </Section>
          )}

          {/* Maintenances */}
          {results?.maintenances?.length > 0 && (
            <Section
              title="Maintenances"
              icon={<Wrench size={13} />}
              count={results.maintenances.length}
            >
              {results.maintenances.map(m => (
                <ResultItem
                  key={m.id}
                  onClick={() => handleNavigate('/maintenances')}
                >
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{m.nom}</div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: 4, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flex: 1 }}>
                      {m.description?.substring(0, 60)}{m.description?.length > 60 ? '…' : ''}
                    </span>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 600,
                      color: STATUT_COLOR[m.statut] || '#666',
                      background: `${STATUT_COLOR[m.statut]}18`,
                      padding: '1px 7px', borderRadius: 10,
                    }}>
                      {m.statut}
                    </span>
                  </div>
                </ResultItem>
              ))}
            </Section>
          )}

          {/* Fournisseurs */}
          {results?.fournisseurs?.length > 0 && (
            <Section
              title="Fournisseurs"
              icon={<Truck size={13} />}
              count={results.fournisseurs.length}
            >
              {results.fournisseurs.map(f => (
                <ResultItem
                  key={f.id}
                  onClick={() => handleNavigate('/fournisseurs')}
                >
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{f.nom}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {f.contact} {f.telephone && `· ${f.telephone}`}
                  </div>
                </ResultItem>
              ))}
            </Section>
          )}

          {/* Footer dropdown */}
          {hasResults && (
            <div style={{
              padding: '0.6rem 1rem',
              borderTop: '1px solid var(--border)',
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {results.total} résultat{results.total > 1 ? 's' : ''} trouvé{results.total > 1 ? 's' : ''}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                ↵ pour naviguer · esc pour fermer
              </span>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

// ── Sous-composants ───────────────────────────────────

const Section = ({ title, icon, count, children }) => (
  <div>
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.4rem',
      padding: '0.5rem 1rem 0.3rem',
      borderBottom: '1px solid var(--surface-2)',
    }}>
      <span style={{ color: 'var(--text-muted)' }}>{icon}</span>
      <span style={{
        fontSize: '0.72rem', fontWeight: 700,
        color: 'var(--text-muted)', textTransform: 'uppercase',
        letterSpacing: '0.08em',
      }}>
        {title}
      </span>
      <span style={{
        fontSize: '0.68rem', background: 'var(--border)',
        color: 'var(--text-muted)', borderRadius: 10,
        padding: '1px 6px', marginLeft: 'auto',
      }}>
        {count}
      </span>
    </div>
    {children}
  </div>
);

const ResultItem = ({ onClick, children }) => (
  <div
    onClick={onClick}
    style={{
      padding: '0.65rem 1rem', cursor: 'pointer',
      borderBottom: '1px solid var(--surface-2)',
      transition: 'background 0.12s',
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'var(--or-pale)'}
    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
  >
    {children}
  </div>
);

export default SearchBar;