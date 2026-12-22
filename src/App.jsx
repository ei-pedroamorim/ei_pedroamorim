import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  FileText,
  ExternalLink,
  Mail,
  BookOpen,
  Award,
  GraduationCap,
  Send,
  CheckCircle2,
  Instagram,
  Globe,
  Linkedin,
  ArrowRight,
  Calendar,
} from 'lucide-react';

// Minimalist Arena/Coliseum SVG Emblem matching the original sketch theme
const ArenaEmblem = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="24" cy="18" rx="18" ry="8" stroke="currentColor" strokeWidth="2.2" />
    <ellipse cx="24" cy="18" rx="11" ry="4.5" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
    <path
      d="M6 18V29C6 33.4183 14.0589 37 24 37C33.9411 37 42 33.4183 42 29V18"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M6 23.5C6 27.9183 14.0589 31.5 24 31.5C33.9411 31.5 42 27.9183 42 23.5"
      stroke="currentColor"
      strokeWidth="1.6"
      opacity="0.75"
    />
    <path d="M14 25V34.5M24 26V37M34 25V34.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const TIMELINE_ITEMS = [
  {
    step: 1,
    year: '2022–2026',
    title: 'Graduação em Educação Física',
    institution: 'Universidade Federal de Ouro Preto · UFOP',
    description:
      'Formação em Educação Física, com pesquisa de conclusão sobre as lembranças de torcedores nos anos iniciais do Mineirão.',
  },
  {
    step: 2,
    year: '2022–2024',
    title: 'PIBID · Ciclo 1',
    institution: 'UFOP · CAPES',
    description:
      'Experiência de iniciação à docência em escola pública, com práticas pedagógicas de Educação Física.',
  },
  {
    step: 3,
    year: '2023–2025',
    title: 'Pesquisas sobre estádios',
    institution: 'Mineirão · Arena MRV',
    description:
      'Estudos sobre memória de torcedores do Mineirão e as expectativas e percepções da torcida atleticana sobre a Arena MRV.',
  },
  {
    step: 4,
    year: '2023–atual',
    title: 'Mestrado em Estudos do Lazer',
    institution: 'Universidade Federal de Minas Gerais',
    description:
      'Pesquisa as relações entre futebol, torcidas, cidade e memória coletiva, com participação no GEFUT e no GEFuT-OP.',
  },
  {
    step: 5,
    year: '2024–2026',
    title: 'PIBID · Ciclo 2 e JEU',
    institution: 'UFOP · CAPES',
    description:
      'Continuidade das experiências no PIBID e atuação no planejamento dos Jogos Esportivos Universitários da UFOP.',
  },
  {
    step: 6,
    year: '2025–atual',
    title: 'Pesquisa e divulgação',
    institution: 'Mineirão · Óbvio Ululante',
    description:
      'Participa de pesquisa sobre as percepções dos torcedores do Mineirão e do programa Óbvio Ululante, dedicado a futebol, cultura e sociedade.',
  },
];

const ORCID_ID = '0009-0005-4992-4778';
const LATTES_URL = 'https://busca-cv-lattes.cnpq.br/curriculo/6737910420070264';
const LINKEDIN_URL = 'https://www.linkedin.com/in/pedro-amorim-449597242';
const ORCID_WORKS_URL = `https://pub.orcid.org/v3.0/${ORCID_ID}/works`;
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
const CATEGORIES = ['Todos', 'Artigos', 'Livros', 'Outros'];

const getWorkValue = (value) => value?.value ?? '';

const mapOrcidWork = (work) => {
  const type = work.type ?? 'other';
  const title = getWorkValue(work.title?.title) || 'Trabalho sem título';
  const normalizedType = type.toLowerCase();
  const category = normalizedType.includes('book') ? 'Livros'
    : normalizedType.includes('article') ? 'Artigos'
      : 'Outros';
  const typeTag = type.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  const externalIds = work['external-ids']?.['external-id'] ?? [];
  const doi = externalIds.find((item) => item['external-id-type']?.toLowerCase() === 'doi');
  const doiValue = getWorkValue(doi?.['external-id-value']);
  const workUrl = getWorkValue(work.url);
  const publicationDate = work['publication-date']?.year?.value;

  return {
    id: work['put-code'] ?? `${title}-${publicationDate ?? ''}`,
    category,
    typeTag,
    year: publicationDate ?? 'Sem data',
    title,
    authors: '',
    venue: getWorkValue(work['journal-title']),
    summary: getWorkValue(work.citation?.['citation-value']),
    doi: doiValue || null,
    externalUrl: workUrl || (doiValue ? `https://doi.org/${doiValue}` : `https://orcid.org/${ORCID_ID}/works`),
    hasPdf: false,
  };
};

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [selectedPublication, setSelectedPublication] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [publications, setPublications] = useState([]);
  const [publicationsLoading, setPublicationsLoading] = useState(true);
  const [publicationsError, setPublicationsError] = useState(false);

  // Contact form state
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Load Google Fonts (Newsreader for editorial headings, Inter for clean UI)
  useEffect(() => {
    const link = document.createElement('link');
    link.href =
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch(ORCID_WORKS_URL, {
      headers: { Accept: 'application/vnd.orcid+json' },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('Não foi possível carregar o ORCID.');
        return response.json();
      })
      .then((data) => {
        const works = (data.group ?? [])
          .map((group) => group['work-summary']?.[0])
          .filter(Boolean)
          .map(mapOrcidWork);
        setPublications(works);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setPublicationsError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setPublicationsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredPublications =
    activeCategory === 'Todos'
      ? publications
      : publications.filter((pub) => pub.category === activeCategory);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      showToast('Por favor, preencha todos os campos antes de enviar.');
      return;
    }
    if (!WEB3FORMS_ACCESS_KEY) {
      showToast('Configure a chave do Web3Forms no arquivo .env.local.');
      return;
    }

    setFormSubmitting(true);
    setFormSubmitted(false);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Nova mensagem do portfólio: ${formData.name.trim()}`,
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Falha ao enviar mensagem.');
      }

      setFormSubmitted(true);
      showToast('Mensagem enviada com sucesso! Retornarei em breve.');
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setFormSubmitted(false), 6000);
    } catch {
      showToast('Não foi possível enviar a mensagem. Tente novamente.');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#FAF9F6] text-[#1E293B] selection:bg-[#0F2942] selection:text-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Inline font helper for serif headings */}
      <style>{`
        .font-serif-editorial {
          font-family: 'Newsreader', Georgia, serif;
        }
        html {
          scroll-behavior: smooth;
        }
      `}</style>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl bg-[#0F2942] px-4 py-3 text-sm font-medium text-white shadow-lg border border-slate-700/60 transition-all"
        >
          <CheckCircle2 className="h-4 w-4 text-[#F59E0B] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-[#0F2942] transition-opacity hover:opacity-80 focus:outline-none"
          >
            <ArenaEmblem className="h-7 w-7 text-[#0F2942]" />
            <span className="font-serif-editorial text-xl font-semibold tracking-tight">
              Pedro Amorim
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollToSection('historia')}
              className="text-sm font-medium text-[#475569] transition-colors hover:text-[#0F2942]"
            >
              Minha História
            </button>
            <button
              onClick={() => scrollToSection('publicacoes')}
              className="text-sm font-medium text-[#475569] transition-colors hover:text-[#0F2942]"
            >
              Publicações
            </button>
            <button
              onClick={() => scrollToSection('contato')}
              className="text-sm font-medium text-[#475569] transition-colors hover:text-[#0F2942]"
            >
              Contato
            </button>
            <a
              href={LATTES_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/25 bg-white px-4 py-2 text-sm font-medium text-[#0F2942] shadow-sm transition-all hover:border-[#0F2942] hover:bg-[#0F2942] hover:text-white"
            >
              Currículo Lattes
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-[#0F2942] hover:bg-[#E2E8F0]/60 md:hidden"
            aria-label="Abrir menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 shadow-md md:hidden">
            <div className="flex flex-col space-y-2">
              <button
                onClick={() => scrollToSection('historia')}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6]"
              >
                Minha História
              </button>
              <button
                onClick={() => scrollToSection('publicacoes')}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6]"
              >
                Publicações
              </button>
              <button
                onClick={() => scrollToSection('contato')}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#1E293B] hover:bg-[#FAF9F6]"
              >
                Contato
              </button>
              <a
                href={LATTES_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-[#0F2942] px-4 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#0F2942] hover:text-white"
              >
                Currículo Lattes
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
            {/* Portrait Image */}
            <div className="md:col-span-5">
              <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-[0_12px_32px_rgba(15,41,66,0.08)] md:max-w-none">
                {!imgError ? (
                  <img
                    src="/images/pedro.jpg"
                    alt="Retrato do Professor Pedro Amorim"
                    onError={() => setImgError(true)}
                    className="aspect-[4/3] w-full rounded-xl object-cover object-top sm:aspect-[4/3] md:aspect-[4/4] md:object-[center_40%]"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl bg-[#0F2942]/5 text-[#0F2942] md:aspect-[4/4]">
                    <GraduationCap className="h-16 w-16 opacity-60" />
                    <span className="mt-2 font-serif-editorial text-lg font-medium">
                      Prof. Pedro Amorim
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Hero Copy */}
            <div className="md:col-span-7">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#B45309]/25 bg-[#B45309]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                <Award className="h-3.5 w-3.5" />
                Docência & Pesquisa
              </div>
              <h1 className="font-serif-editorial text-4xl font-semibold leading-tight tracking-tight text-[#0F2942] sm:text-5xl lg:text-[3.4rem]">
                Olá, eu sou Pedro Amorim
              </h1>
              <p className="mt-3 text-lg font-medium text-[#334155]">
                Mestrando em Estudos do Lazer | Educação Física e futebol
              </p>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#475569]">
                Sou graduado em Educação Física pela UFOP e mestrando em Estudos do Lazer
                pela UFMG. Pesquiso futebol, torcidas, memória social e as transformações
                dos estádios, com atenção às experiências de torcedores em Minas Gerais.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => scrollToSection('publicacoes')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#193d5f] focus:outline-none focus:ring-2 focus:ring-[#0F2942] focus:ring-offset-2"
                >
                  Conhecer Publicações
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => scrollToSection('contato')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-medium text-[#1E293B] shadow-sm transition-all hover:border-[#0F2942] hover:text-[#0F2942]"
                >
                  Contato
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Minha História (Timeline Section) */}
        <section
          id="historia"
          className="scroll-mt-20 border-y border-[#E2E8F0] bg-[#FFFFFF]/60 py-16 md:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 max-w-2xl">
              <h2 className="font-serif-editorial text-3xl font-semibold text-[#0F2942] sm:text-4xl">
                Minha História
              </h2>
              <p className="mt-2 text-base text-[#475569]">
                Da formação em Educação Física às pesquisas sobre futebol, torcidas e memória
                social, minha trajetória conecta educação, lazer e cultura esportiva.
              </p>
            </div>

            {/* Desktop Timeline */}
            <div className="hidden md:block">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
                  {TIMELINE_ITEMS.map((item) => (
                    <div key={item.step} className="relative flex flex-col items-center">
                      {/* Numbered Node */}
                      <div className="relative z-10 mb-6 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#B45309] bg-[#FAF9F6] text-sm font-bold text-[#B45309] shadow-sm">
                        {item.step}
                      </div>

                      {/* Card */}
                      <article className="flex h-full w-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(15,23,42,0.08)]">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                          <Calendar className="h-3 w-3" />
                          {item.year}
                        </span>
                        <h3 className="mt-1.5 font-serif-editorial text-xl font-semibold text-[#0F2942]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-[#64748B]">
                          {item.institution}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                          {item.description}
                        </p>
                      </article>
                    </div>
                  ))}
              </div>
            </div>

            {/* Mobile Vertical Timeline */}
            <div className="relative md:hidden">
              <div
                className="absolute bottom-4 left-5 top-4 w-[2px] bg-[#B45309]/35"
                aria-hidden="true"
              />
              <div className="space-y-6">
                {TIMELINE_ITEMS.map((item) => (
                  <div key={item.step} className="relative flex items-start gap-4">
                    <div className="relative z-10 mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#B45309] bg-[#FAF9F6] text-sm font-bold text-[#B45309] shadow-sm">
                      {item.step}
                    </div>
                    <article className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                        {item.year}
                      </span>
                      <h3 className="mt-0.5 font-serif-editorial text-lg font-semibold text-[#0F2942]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#64748B]">
                        {item.institution}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                        {item.description}
                      </p>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Publicações Section */}
        <section id="publicacoes" className="scroll-mt-20 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif-editorial text-3xl font-semibold text-[#0F2942] sm:text-4xl">
                  Publicações
                </h2>
                <p className="mt-2 text-base text-[#475569]">
                  Seleção de artigos, livros, capítulos e projetos em andamento.
                </p>
              </div>

              {/* Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filtrar publicações por categoria"
                className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-sm"
              >
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-[#0F2942] text-white shadow-sm'
                          : 'text-[#475569] hover:bg-[#FAF9F6] hover:text-[#0F2942]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {publicationsLoading && (
              <p className="mt-10 text-sm text-[#475569]" role="status">
                Carregando publicações do ORCID…
              </p>
            )}
            {publicationsError && (
              <p className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
                Não foi possível carregar as publicações agora. Você pode consultá-las no{' '}
                <a className="font-semibold underline" href={`https://orcid.org/${ORCID_ID}/works`} target="_blank" rel="noreferrer">
                  perfil ORCID
                </a>.
              </p>
            )}
            {!publicationsLoading && !publicationsError && publications.length === 0 && (
              <p className="mt-10 text-sm text-[#475569]">
                Não há publicações públicas cadastradas neste perfil ORCID.
              </p>
            )}

            {/* Publication Cards Grid */}
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPublications.map((pub) => (
                <article
                  key={pub.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-1 hover:border-[#CBD5E1] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)]"
                >
                  <div>
                    {/* Metadata Pills */}
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#B45309]/10 px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
                        {pub.typeTag}
                      </span>
                      <span className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-xs font-medium text-[#475569]">
                        {pub.year}
                      </span>
                      {pub.doi && (
                        <span className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-xs font-medium text-[#475569]">
                          DOI
                        </span>
                      )}
                      {pub.hasPdf && (
                        <span className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-xs font-medium text-[#475569]">
                          PDF
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif-editorial text-xl font-semibold leading-snug text-[#0F2942] transition-colors group-hover:text-[#B45309]">
                      {pub.title}
                    </h3>
                    {pub.authors && <p className="mt-2 text-xs font-medium text-[#64748B]">{pub.authors}</p>}
                    {pub.venue && <p className="mt-3 text-xs italic text-[#64748B]">{pub.venue}</p>}
                    {pub.summary && <p className="mt-3 text-sm leading-relaxed text-[#475569]">{pub.summary}</p>}
                  </div>

                  {/* Card Actions */}
                  <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                    <button
                      onClick={() => setSelectedPublication(pub)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] transition-colors hover:text-[#B45309]"
                    >
                      <BookOpen className="h-4 w-4" />
                      Ver detalhes
                    </button>

                    <div className="flex items-center gap-2">
                      {pub.hasPdf && (
                        <button
                          onClick={() =>
                            showToast(`Simulando download do PDF: "${pub.title}"`)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#475569] hover:border-[#0F2942] hover:text-[#0F2942]"
                          title="Baixar PDF"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contato"
          className="scroll-mt-20 border-t border-[#E2E8F0] bg-[#FFFFFF] py-16 md:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="font-serif-editorial text-3xl font-semibold text-[#0F2942] sm:text-4xl">
                  Contato
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#475569]">
                  Aberto para convites de palestras, bancas avaliadoras, orientações e
                  parcerias de pesquisa. Envie uma mensagem pelo formulário ao lado ou
                  pelos canais acadêmicos.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex items-center gap-3 text-sm text-[#334155]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF9F6] border border-[#E2E8F0] text-[#0F2942]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">E-mail acadêmico</p>
                      <p className="font-medium text-[#0F2942]">
                        pedrocorrea2003@gmail.com
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#334155]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF9F6] border border-[#E2E8F0] text-[#0F2942]">
                      <Instagram className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#64748B]">Instagram</p>
                      <p className="font-medium text-[#0F2942]">@ei_pedroamorim</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleFormSubmit}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6] p-6 shadow-sm sm:p-8"
                >
                  {formSubmitted && (
                    <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      <span>
                        Obrigado pelo contato! Sua mensagem foi registrada com sucesso.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                      >
                        Nome
                      </label>
                      <input
                        id="name"
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Seu nome completo"
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#1E293B] outline-none transition-all focus:border-[#0F2942] focus:ring-2 focus:ring-[#0F2942]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                      >
                        E-mail
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="voce@exemplo.com"
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#1E293B] outline-none transition-all focus:border-[#0F2942] focus:ring-2 focus:ring-[#0F2942]/15"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="message"
                      className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                    >
                      Mensagem
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Escreva sobre seu projeto, dúvida ou convite..."
                      className="w-full resize-none rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#1E293B] outline-none transition-all focus:border-[#0F2942] focus:ring-2 focus:ring-[#0F2942]/15"
                    />
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="submit"
                      disabled={formSubmitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#193d5f] disabled:cursor-wait disabled:opacity-70 sm:w-auto"
                    >
                      <Send className="h-4 w-4" />
                      {formSubmitting ? 'Enviando…' : 'Enviar Mensagem'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#F3F1EC]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5 text-[#0F2942]">
                <ArenaEmblem className="h-7 w-7" />
                <span className="font-serif-editorial text-xl font-semibold">
                  Pedro Amorim
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Professor, pesquisador e orientador acadêmico. Portfólio dedicado à
                divulgação científica e projetos educacionais.
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F2942]">
                Navegação
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <button
                    onClick={() => scrollToSection('historia')}
                    className="transition-colors hover:text-[#0F2942]"
                  >
                    Minha História
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection('publicacoes')}
                    className="transition-colors hover:text-[#0F2942]"
                  >
                    Publicações
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection('contato')}
                    className="transition-colors hover:text-[#0F2942]"
                  >
                    Contato
                  </button>
                </li>
              </ul>
            </div>

            {/* Academic Links */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F2942]">
                Perfis Acadêmicos
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <a
                    href={LATTES_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0F2942]"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Currículo Lattes
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => showToast('Link para Google Scholar')}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0F2942]"
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    Google Scholar
                  </button>
                </li>
                <li>
                  <a
                    href={`https://orcid.org/${ORCID_ID}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0F2942]"
                  >
                    <Award className="h-3.5 w-3.5" />
                    ORCID
                  </a>
                </li>
                <li>
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0F2942]"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F2942]">
                Contato
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#B45309]" />
                  <span>pedrocorrea2003@gmail.com </span>
                </li>
                <li className="flex items-center gap-2">
                  <Instagram className="h-3.5 w-3.5 text-[#B45309]" />
                  <span>@ei_pedroamorim</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[#E2E8F0] pt-6 text-center text-xs text-[#64748B] sm:text-left">
            © {new Date().getFullYear()} Pedro Amorim. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      {/* Publication Detail Modal */}
      {selectedPublication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/45 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPublication(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md bg-[#B45309]/10 px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
                  {selectedPublication.typeTag}
                </span>
                <span className="rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-xs font-medium text-[#475569]">
                  {selectedPublication.year}
                </span>
              </div>
              <button
                onClick={() => setSelectedPublication(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#FAF9F6] hover:text-[#0F2942]"
                aria-label="Fechar detalhes"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3
              id="modal-title"
              className="mt-4 font-serif-editorial text-2xl font-semibold leading-snug text-[#0F2942]"
            >
              {selectedPublication.title}
            </h3>
            {selectedPublication.authors && (
              <p className="mt-2 text-sm font-medium text-[#334155]">{selectedPublication.authors}</p>
            )}
            {selectedPublication.venue && (
              <p className="mt-0.5 text-xs italic text-[#64748B]">{selectedPublication.venue}</p>
            )}

            {selectedPublication.summary && (
              <p className="mt-4 text-sm leading-relaxed text-[#475569]">{selectedPublication.summary}</p>
            )}

            {selectedPublication.doi && (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#475569]">
                <span className="font-semibold text-[#0F2942]">DOI:</span>{' '}
                {selectedPublication.doi}
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                onClick={() => setSelectedPublication(null)}
                className="rounded-xl border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#FAF9F6]"
              >
                Fechar
              </button>
              {selectedPublication.externalUrl && (
                <a
                  href={selectedPublication.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2 text-sm font-medium text-white hover:bg-[#193d5f]"
                >
                  <ExternalLink className="h-4 w-4" />
                  Acessar publicação
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
