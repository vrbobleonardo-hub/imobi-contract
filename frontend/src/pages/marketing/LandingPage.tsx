import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { createCheckoutSession, PlanId } from '../../lib/api';

const LandingPage = () => {
  const navigate = useNavigate();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('basic_monthly');
  const [email, setEmail] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutInfo, setCheckoutInfo] = useState('');

  useEffect(() => {
    const savedEmail = localStorage.getItem('imobi_email');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const goToApp = () => navigate('/app');

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openCheckout = (plan: PlanId) => {
    setSelectedPlan(plan);
    setCheckoutOpen(true);
    setCheckoutError('');
    setCheckoutInfo('');
  };

  const startCheckout = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setCheckoutError('Informe um e-mail válido para continuar.');
      return;
    }
    try {
      setCheckoutLoading(true);
      setCheckoutError('');
      setCheckoutInfo('Preparando checkout seguro...');
      localStorage.setItem('imobi_email', email);
      const result = await createCheckoutSession(selectedPlan, email);
      if (result.checkoutUrl) {
        setCheckoutInfo('Redirecionando para o Mercado Pago...');
        window.location.href = result.checkoutUrl;
      } else {
        setCheckoutError('Não foi possível abrir o checkout agora. Tente novamente.');
      }
    } catch (err: any) {
      setCheckoutError(err?.message || 'Erro ao iniciar checkout.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="landing">
      <Navbar onStart={() => openCheckout('basic_monthly')} onEnter={goToApp} onAnchor={(id) => scrollTo(id)} />
      <Hero onPrimary={() => openCheckout('basic_monthly')} onSecondary={() => scrollTo('features')} />
      <FeatureGrid />
      <HowItWorks />
      <AiSection onCta={() => openCheckout('pro_monthly')} />
      <Plans onStart={openCheckout} />
      <FinalCta onStart={() => openCheckout('basic_monthly')} />
      <FaqSection />
      <Footer />

      {checkoutOpen && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <div className="header" style={{ margin: 0 }}>
                <h3 style={{ margin: 0 }}>Assinar plano</h3>
                <button className="btn ghost" onClick={() => setCheckoutOpen(false)} disabled={checkoutLoading}>
                  Fechar
                </button>
              </div>
            </div>
            <div className="modal-body">
              <p className="muted" style={{ marginTop: 0 }}>
                Informe seu e-mail para criar a assinatura. Usamos Mercado Pago com pagamento seguro.
              </p>
              <div className="input">
                <label>E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@imobiliaria.com"
                />
              </div>
              <div className="input">
                <label>Plano</label>
                <select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value as PlanId)}>
                  <option value="basic_monthly">Basic mensal - R$49,90</option>
                  <option value="pro_monthly">Pro mensal - R$97,00</option>
                </select>
              </div>
              {checkoutError && <p style={{ color: '#ef4444', margin: 0 }}>{checkoutError}</p>}
              {checkoutInfo && <p className="muted">{checkoutInfo}</p>}
              <p className="badge-soft" style={{ marginTop: 8, width: 'fit-content' }}>
                Você será direcionado ao checkout seguro do Mercado Pago.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn ghost" onClick={() => setCheckoutOpen(false)} disabled={checkoutLoading}>
                Cancelar
              </button>
              <button className="btn primary" onClick={startCheckout} disabled={checkoutLoading}>
                {checkoutLoading ? 'Redirecionando...' : 'Ir para pagamento'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

type NavbarProps = { onStart: () => void; onEnter: () => void; onAnchor: (id: string) => void };
const Navbar = ({ onStart, onEnter, onAnchor }: NavbarProps) => (
  <header className="landing-nav sticky glassy">
    <div className="landing-container nav-inner">
      <div className="nav-left">
        <div className="logo-mark">IC</div>
        <span className="logo-text">ImobiContract</span>
      </div>
      <nav className="nav-links">
        <button onClick={() => onAnchor('features')}>Funcionalidades</button>
        <button onClick={() => onAnchor('how-it-works')}>Como funciona</button>
        <button onClick={() => onAnchor('pricing')}>Planos</button>
        <button onClick={() => onAnchor('faq')}>FAQ</button>
      </nav>
      <div className="nav-actions">
        <button className="btn ghost" onClick={onEnter}>
          Entrar no app
        </button>
        <button className="btn primary" onClick={onStart}>
          Começar agora
        </button>
      </div>
    </div>
  </header>
);

type HeroProps = { onPrimary: () => void; onSecondary: () => void };
const Hero = ({ onPrimary, onSecondary }: HeroProps) => (
  <section className="hero premium" id="hero">
    <div className="landing-container hero-grid-premium">
      <div className="hero-text fade-in">
        <p className="badge-soft">SaaS para corretores e imobiliárias</p>
        <h1>
          Gestão de contratos <span className="text-gradient">simplificada</span> e vistoria com IA.
        </h1>
        <p className="hero-sub">
          Um painel único para mentor jurídico, contratos, notificações e vistorias com inteligência artificial.
        </p>
        <div className="hero-actions">
          <button className="btn primary" onClick={onPrimary}>
            Começar agora
          </button>
          <button className="btn ghost" onClick={onSecondary}>
            Ver o painel por dentro
          </button>
        </div>
        <div className="hero-meta">
          <span className="pill green">IA Jurídica</span>
          <span className="pill gray">Mercado Pago seguro</span>
          <span className="pill gray">Sem fidelidade</span>
        </div>
      </div>
      <div className="hero-mock elevate" id="preview">
        <div className="mock-card floating">
          <div className="mock-header">
            <span>Resumo da operação</span>
            <span className="pill green">Ativo</span>
          </div>
          <div className="mock-metrics">
            <div>
              <p className="mock-label">Contratos</p>
              <p className="mock-value">24</p>
            </div>
            <div>
              <p className="mock-label">Vistorias</p>
              <p className="mock-value">8</p>
            </div>
            <div>
              <p className="mock-label">Notificações</p>
              <p className="mock-value">12</p>
            </div>
          </div>
          <div className="mock-list">
            <p className="mock-title">Atividade recente</p>
            <div className="mock-row">
              <span className="dot blue" /> Contrato “Apto 303” criado
            </div>
            <div className="mock-row">
              <span className="dot green" /> Vistoria “Casa Jardim” concluída
            </div>
            <div className="mock-row">
              <span className="dot amber" /> Notificação enviada para João
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

type FeatureCardProps = { title: string; description: string };
const FeatureCard = ({ title, description }: FeatureCardProps) => (
  <div className="feature-card elevate">
    <div className="feature-icon">★</div>
    <h4>{title}</h4>
    <p>{description}</p>
  </div>
);

const FeatureGrid = () => (
  <section className="section" id="features">
    <div className="section-header">
      <p className="badge-soft">Funcionalidades</p>
      <h2>Ferramentas essenciais em um único painel</h2>
      <p className="muted">Arquitetado para o cotidiano do corretor e da imobiliária.</p>
    </div>
    <div className="features-grid premium">
      <FeatureCard
        title="Mentor jurídico imobiliário"
        description="Apoio imediato para locação, reajustes e notificações em linguagem simples."
      />
      <FeatureCard
        title="Vistorias com IA"
        description="Envie fotos e receba laudo detalhado com checklist de danos e recomendações."
      />
      <FeatureCard
        title="Contratos organizados"
        description="Painel com status, datas e próximos passos para cada contrato."
      />
      <FeatureCard
        title="Notificações e prazos"
        description="Alertas de vencimento, reajuste e assinatura sempre visíveis."
      />
      <FeatureCard title="Fluxo seguro" description="Checkout Mercado Pago e dados protegidos na nuvem." />
      <FeatureCard title="Equipe alinhada" description="Uma única fonte de verdade para contratos, laudos e prazos." />
    </div>
  </section>
);

type AiSectionProps = { onCta: () => void };
const AiSection = ({ onCta }: AiSectionProps) => (
  <section className="ai-section">
    <div className="ai-card">
      <div className="badge-strong">Inteligência Artificial</div>
      <h3>Consultoria jurídica com IA avançada</h3>
      <p>
        Especializada em direito imobiliário brasileiro (Lei 8.245/91, Código Civil, CPC) para apoiar corretores e
        imobiliárias com respostas claras e contextualizadas.
      </p>
      <ul>
        <li>✔ Análise jurídica baseada na Lei 8.245/91</li>
        <li>✔ Detecção automática de riscos e pendências</li>
        <li>✔ Geração de notificações extrajudiciais</li>
        <li>✔ Cálculos de multas e reajustes</li>
      </ul>
      <button className="btn accent" onClick={onCta}>
        Experimentar IA
      </button>
    </div>
  </section>
);

const HowItWorks = () => (
  <section className="section light" id="how-it-works">
    <div className="landing-container">
      <div className="section-header left">
        <p className="badge-soft">Como funciona</p>
        <h2>Operação fluida em três passos</h2>
        <p className="muted">Da assinatura ao laudo de vistoria em minutos.</p>
      </div>
      <div className="timeline">
        <TimelineItem
          step="1"
          title="Crie sua conta e assinatura"
          description="Escolha o plano mensal e ative em poucos cliques via Mercado Pago."
        />
        <TimelineItem
          step="2"
          title="Ative IA jurídica e vistorias"
          description="Tire dúvidas e gere laudos com fotos, mantendo a equipe alinhada."
        />
        <TimelineItem
          step="3"
          title="Organize contratos e notificações"
          description="Tudo no mesmo painel: status, prazos, locadores e locatários."
        />
      </div>
    </div>
  </section>
);

type TimelineItemProps = { step: string; title: string; description: string };
const TimelineItem = ({ step, title, description }: TimelineItemProps) => (
  <div className="timeline-item">
    <div className="timeline-badge">{step}</div>
    <div>
      <h4>{title}</h4>
      <p className="muted">{description}</p>
    </div>
  </div>
);

type PricingProps = { onStart: (plan: PlanId) => void };
const Plans = ({ onStart }: PricingProps) => (
  <section className="section" id="pricing">
    <div className="landing-container">
      <div className="section-header">
        <p className="badge-soft">Planos</p>
        <h2>Planos pensados para quem vive de locação</h2>
        <p className="muted">Assine em minutos e comece a usar o painel completo.</p>
      </div>
      <div className="pricing-grid">
        <PricingCard
          title="Basic mensal"
          price="R$49,90/mês"
          subtitle="Para quem está começando"
          description="Inclui mentor jurídico e vistorias básicas."
          features={['Consultas IA básicas', '1 vistoria/mês', '1 contrato ativo']}
          highlight={false}
          buttonLabel="Assinar este plano"
          onClick={() => onStart('basic_monthly')}
        />
        <PricingCard
          title="Pro mensal"
          price="R$97,00/mês"
          subtitle="Para quem quer velocidade"
          description="Ideal para imobiliárias e corretores com vários contratos por mês."
          highlight
          badge="Mais Popular"
          features={['Consultas IA ilimitadas', '10 vistorias/mês', 'Contratos ilimitados']}
          buttonLabel="Assinar este plano"
          onClick={() => onStart('pro_monthly')}
        />
      </div>
    </div>
  </section>
);

type PricingCardProps = {
  title: string;
  price: string;
  subtitle: string;
  features: string[];
  highlight?: boolean;
  badge?: string;
  buttonLabel: string;
  onClick: () => void;
  description?: string;
};

const PricingCard = ({
  title,
  price,
  subtitle,
  features,
  highlight,
  badge,
  buttonLabel,
  onClick,
  description,
}: PricingCardProps) => (
  <div className={`pricing-card ${highlight ? 'highlight' : ''}`}>
    {badge && <div className="badge-strong">{badge}</div>}
    <h4>{title}</h4>
    <p className="price">{price}</p>
    <p className="muted">{subtitle}</p>
    {description && <p className="muted">{description}</p>}
    <ul className="pricing-features">
      {features.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
    <button className={`btn ${highlight ? 'accent' : 'primary'}`} onClick={onClick}>
      {buttonLabel}
    </button>
  </div>
);

const FinalCta = ({ onStart }: { onStart: () => void }) => (
  <section className="section">
    <div className="landing-container">
      <div className="final-cta">
        <h2>Pronto para simplificar sua gestão de contratos?</h2>
        <p className="muted" style={{ color: '#cbd5e1' }}>
          Comece com o plano mensal e experimente o fluxo completo com IA jurídica e vistorias.
        </p>
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <button className="btn primary" onClick={onStart}>
            Começar gratuitamente
          </button>
        </div>
      </div>
    </div>
  </section>
);

const FaqSection = () => (
  <section className="section light" id="faq">
    <div className="landing-container">
      <div className="section-header">
        <p className="badge-soft">FAQ</p>
        <h2>Perguntas frequentes</h2>
      </div>
      <div className="faq-grid">
        <FaqItem pergunta="Preciso ser advogado?">
          Não. O mentor jurídico é um apoio, mas não substitui consulta formal com um advogado.
        </FaqItem>
        <FaqItem pergunta="Funciona para locação residencial e comercial?">
          Sim. O conteúdo é pensado para locação urbana, seja comercial ou residencial.
        </FaqItem>
        <FaqItem pergunta="Consigo emitir laudo só com foto?">
          Sim. A IA ajuda a descrever os ambientes, mas recomendamos vistoria presencial quando houver danos graves.
        </FaqItem>
        <FaqItem pergunta="Posso cancelar quando quiser?">
          Sim. Planos mensais sem fidelidade. Cancele a qualquer momento.
        </FaqItem>
      </div>
    </div>
  </section>
);

type FaqItemProps = { pergunta: string; children: string };
const FaqItem = ({ pergunta, children }: FaqItemProps) => (
  <div className="faq-item">
    <p className="faq-question">{pergunta}</p>
    <p className="faq-answer">{children}</p>
  </div>
);

const Footer = () => (
  <footer className="landing-footer">
    <div className="landing-container footer-inner">
      <div className="footer-left">
        <div className="logo-mark small">IC</div>
        <span>ImobiContract</span>
      </div>
      <div className="footer-right">
        ImobiContract — ferramenta para corretores e imobiliárias. Este sistema não substitui um parecer jurídico formal.
      </div>
    </div>
  </footer>
);

export default LandingPage;
