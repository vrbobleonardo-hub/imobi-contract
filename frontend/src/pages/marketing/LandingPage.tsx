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

  useEffect(() => {
    const savedEmail = localStorage.getItem('imobi_email');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const goToApp = () => navigate('/app');

  const scrollToPricing = () => {
    const el = document.getElementById('pricing');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      goToApp();
    }
  };

  const openCheckout = (plan: PlanId) => {
    setSelectedPlan(plan);
    setCheckoutOpen(true);
    setCheckoutError('');
  };

  const startCheckout = async () => {
    if (!email) {
      setCheckoutError('Informe um e-mail para continuar.');
      return;
    }
    try {
      setCheckoutLoading(true);
      setCheckoutError('');
      localStorage.setItem('imobi_email', email);
      const result = await createCheckoutSession(selectedPlan, email);
      if (result.checkoutUrl) {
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
      <Navbar onStart={() => openCheckout('basic_monthly')} onPricing={scrollToPricing} onEnter={goToApp} />
      <Hero onPrimary={() => openCheckout('basic_monthly')} onSecondary={goToApp} />
      <Features />
      <AiSection onCta={() => openCheckout('pro_monthly')} />
      <Pricing onStart={openCheckout} />
      <FinalCta onStart={() => openCheckout('basic_monthly')} />
      <Footer />
      {checkoutOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Assinar plano</h3>
            <p className="muted">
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
            {checkoutError && <p style={{ color: '#ef4444' }}>{checkoutError}</p>}
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setCheckoutOpen(false)} disabled={checkoutLoading}>
                Cancelar
              </button>
              <button className="btn primary" onClick={startCheckout} disabled={checkoutLoading}>
                {checkoutLoading ? 'Redirecionando...' : 'Ir para pagamento'}
              </button>
            </div>
            <p className="badge-soft" style={{ marginTop: 8 }}>
              Você será direcionado ao checkout seguro do Mercado Pago.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

type NavbarProps = { onStart: () => void; onPricing: () => void; onEnter: () => void };
const Navbar = ({ onStart, onPricing, onEnter }: NavbarProps) => (
  <header className="landing-nav">
    <div className="nav-left">
      <div className="logo-mark">IC</div>
      <span className="logo-text">ImobiContract</span>
    </div>
    <nav className="nav-links">
      <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
        Funcionalidades
      </button>
      <button onClick={onPricing}>Preços</button>
      <button onClick={() => window.open('mailto:contato@imobicontract.com', '_self')}>Contato</button>
    </nav>
    <div className="nav-actions">
      <button className="btn ghost" onClick={onEnter}>
        Entrar
      </button>
      <button className="btn primary" onClick={onStart}>
        Começar Grátis
      </button>
    </div>
  </header>
);

type HeroProps = { onPrimary: () => void; onSecondary: () => void };
const Hero = ({ onPrimary, onSecondary }: HeroProps) => (
  <section className="hero">
    <div className="hero-content">
      <p className="badge-soft">SaaS imobiliário completo</p>
      <h1>
        <span>Gestão de Contratos</span>
        <span className="highlight">Simplificada</span>
      </h1>
      <p className="hero-sub">
        Crie, envie e gerencie contratos imobiliários de forma automática e profissional. Tudo em um só lugar.
      </p>
      <div className="hero-actions">
        <button className="btn primary" onClick={onPrimary}>
          Começar Agora
        </button>
        <button className="btn ghost" onClick={onSecondary}>
          Ver Dashboard
        </button>
      </div>
      <div className="hero-cards">
        <FeatureCard
          title="Contratos Digitais"
          description="Crie e personalize contratos de locação com templates prontos."
        />
        <FeatureCard
          title="Automação Total"
          description="Lembretes automáticos de vencimentos e renovações."
        />
        <FeatureCard
          title="Armazenamento Seguro"
          description="Documentos organizados em pastas virtuais protegidas."
        />
      </div>
    </div>
  </section>
);

type FeatureCardProps = { title: string; description: string };
const FeatureCard = ({ title, description }: FeatureCardProps) => (
  <div className="feature-card">
    <div className="feature-icon">★</div>
    <h4>{title}</h4>
    <p>{description}</p>
  </div>
);

const Features = () => (
  <section className="section" id="features">
    <div className="section-header">
      <p className="badge-soft">Funcionalidades</p>
      <h2>Tudo que você precisa para gerenciar contratos</h2>
      <p className="muted">Funcionalidades desenvolvidas especialmente para o mercado imobiliário.</p>
    </div>
    <div className="features-grid">
      <FeatureCard
        title="Templates de Contratos"
        description="Biblioteca completa de contratos pré-aprovados juridicamente."
      />
      <FeatureCard
        title="Lembretes Automáticos"
        description="Notificações para vencimentos, renovações e reajustes."
      />
      <FeatureCard
        title="Armazenamento Seguro"
        description="Documentos organizados em pastas protegidas."
      />
      <FeatureCard
        title="Gestão de Clientes"
        description="Histórico completo de cada cliente e seus contratos."
      />
    </div>
  </section>
);

type AiSectionProps = { onCta: () => void };
const AiSection = ({ onCta }: AiSectionProps) => (
  <section className="ai-section">
    <div className="ai-card">
      <div className="badge-strong">Inteligência Artificial</div>
      <h3>Consultoria Jurídica com IA Avançada</h3>
      <p>
        IA especializada em direito imobiliário brasileiro (Lei 8.245/91, Código Civil, CPC) para apoiar corretores
        e imobiliárias com linguagem clara.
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

type PricingProps = { onStart: (plan: PlanId) => void };
const Pricing = ({ onStart }: PricingProps) => (
  <section className="section" id="pricing">
    <div className="section-header">
      <p className="badge-soft">Planos</p>
      <h2>Planos que cabem no seu bolso</h2>
      <p className="muted">Comece grátis e evolua conforme sua necessidade.</p>
    </div>
    <div className="pricing-grid">
      <PricingCard
        title="Grátis"
        price="R$0/mês"
        subtitle="Para experimentar"
        features={[
          '3 consultas IA/mês',
          '1 contrato ativo',
          '1 vistoria/mês',
          'Notificações ilimitadas (desativado)',
        ]}
        highlight={false}
        buttonLabel="Começar Grátis"
        onClick={() => onStart('basic_monthly')}
      />
      <PricingCard
        title="Padrão"
        price="R$39,90/mês"
        subtitle="Para profissionais"
        highlight
        badge="Mais Popular"
        features={[
          'Consultas IA ilimitadas',
          'Contratos ilimitados',
          '10 vistorias/mês',
          'Notificações ilimitadas',
        ]}
        buttonLabel="Assinar Agora"
        onClick={() => onStart('pro_monthly')}
      />
      <PricingCard
        title="Premium"
        price="R$59,90/mês"
        subtitle="Para imobiliárias"
        features={[
          'Consultas IA ilimitadas',
          'Contratos ilimitados',
          'Vistorias ilimitadas',
          'Notificações ilimitadas',
          'Comparativo de vistorias',
          'Logo personalizada nos laudos',
        ]}
        highlight={false}
        buttonLabel="Assinar Premium"
        onClick={() => onStart('pro_monthly')}
      />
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
}: PricingCardProps) => (
  <div className={`pricing-card ${highlight ? 'highlight' : ''}`}>
    {badge && <div className="badge-strong">{badge}</div>}
    <h4>{title}</h4>
    <p className="price">{price}</p>
    <p className="muted">{subtitle}</p>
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

type FinalCtaProps = { onStart: () => void };
const FinalCta = ({ onStart }: FinalCtaProps) => (
  <section className="final-cta">
    <h3>Pronto para simplificar sua gestão de contratos?</h3>
    <p>Comece gratuitamente e descubra como a automação pode transformar seu dia a dia.</p>
    <button className="btn primary" onClick={onStart}>
      Começar Gratuitamente
    </button>
  </section>
);

const Footer = () => (
  <footer className="landing-footer">
    <div className="footer-left">
      <div className="logo-mark small">IC</div>
      <span>ImobiContract</span>
    </div>
    <div className="footer-right">© 2025 ImobiContract. Todos os direitos reservados.</div>
  </footer>
);

export default LandingPage;
