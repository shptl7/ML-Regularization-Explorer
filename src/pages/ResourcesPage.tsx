
import { BookOpen, ExternalLink, FileText, Code, Video, Lightbulb, AlertTriangle, Library } from 'lucide-react';
import { GlossaryPage } from '../components/Glossary';

const CHEATSHEET = [
  {
    technique: 'L1 (Lasso)',
    formula: 'L + λΣ|wᵢ|',
    effect: 'Sparse weights (feature selection)',
    strength: 'λ = 0.001–0.1 typical',
    color: '#7a9b76',
  },
  {
    technique: 'L2 (Ridge)',
    formula: 'L + λΣwᵢ²',
    effect: 'Small, distributed weights',
    strength: 'λ = 0.001–0.1 typical',
    color: '#2e4057',
  },
  {
    technique: 'Elastic Net',
    formula: 'L + λ(α|w| + (1-α)w²)',
    effect: 'Sparse + stable groups',
    strength: 'α ∈ [0,1], λ varies',
    color: '#5e7e86',
  },
  {
    technique: 'Dropout',
    formula: 'hᵢ = mᵢ · f(x)',
    effect: 'Prevents co-adaptation',
    strength: 'p = 0.1–0.5 typical',
    color: '#c46a4a',
  },
  {
    technique: 'Weight Decay',
    formula: 'w ← w(1-ηλ) - η∇L',
    effect: 'Direct weight shrinkage',
    strength: 'λ = 1e-4 to 1e-2',
    color: '#b8a56b',
  },
  {
    technique: 'Early Stopping',
    formula: 'Stop if val_loss ↑',
    effect: 'Limits effective model capacity',
    strength: 'patience = 5–50 epochs',
    color: '#6b4f42',
  },
];

const COMMON_MISTAKES = [
  {
    mistake: 'Using L2 with Adam optimizer',
    why: 'L2 gradient is scaled by adaptive learning rate, weakening regularization for large-gradient parameters',
    fix: 'Use AdamW (decoupled weight decay) instead',
  },
  {
    mistake: 'Too much dropout',
    why: 'High dropout rates (>0.5) can prevent the network from learning anything useful',
    fix: 'Start with 0.1–0.3 and increase gradually. Use less dropout in early layers.',
  },
  {
    mistake: 'Regularizing the bias terms',
    why: 'Bias terms don\'t contribute to overfitting since they don\'t interact with input features',
    fix: 'Exclude bias terms from L1/L2 penalties (most frameworks do this by default)',
  },
  {
    mistake: 'Not using validation set for early stopping',
    why: 'Monitoring training loss won\'t detect overfitting — you need held-out data',
    fix: 'Always monitor validation metrics. Use k-fold cross-validation for small datasets.',
  },
  {
    mistake: 'Applying same λ to all layers',
    why: 'Different layers may need different regularization strengths',
    fix: 'Consider per-layer regularization or use techniques like BatchNorm that auto-adjust.',
  },
  {
    mistake: 'Over-regularizing small datasets',
    why: 'Small datasets need some capacity to learn; too much regularization kills learning',
    fix: 'Use data augmentation, transfer learning, or lighter regularization.',
  },
];

const DECISION_GUIDE = [
  { scenario: 'Many irrelevant features', recommended: 'L1 or Elastic Net', reason: 'L1 performs automatic feature selection' },
  { scenario: 'Correlated features', recommended: 'L2 or Elastic Net', reason: 'L1 randomly picks one; L2/EN keep groups' },
  { scenario: 'Deep neural network', recommended: 'Dropout + Weight Decay', reason: 'Standard practice in modern deep learning' },
  { scenario: 'Limited data', recommended: 'Strong regularization + augmentation', reason: 'More constraint needed with less data' },
  { scenario: 'Linear/logistic regression', recommended: 'L1 or L2', reason: 'Classic regularization for linear models' },
  { scenario: 'Using Adam optimizer', recommended: 'Weight Decay (AdamW)', reason: 'L2 interacts poorly with adaptive LR' },
  { scenario: 'Interpretability needed', recommended: 'L1 (Lasso)', reason: 'Sparse model is easier to interpret' },
  { scenario: 'Quick baseline', recommended: 'Early Stopping', reason: 'Simplest to implement, always a good idea' },
];

export default function ResourcesPage() {
  return (
    <div className="pt-16 min-h-screen px-4 pb-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <div className="caption mb-2">Reference</div>
          <h1 className="text-3xl font-bold text-ink mb-2">
            <BookOpen className="inline mr-2" size={28} />
            Resources &amp; Cheat Sheets
          </h1>
          <p className="text-dark-200 text-sm">Quick reference guides and practical advice for regularization</p>
        </div>

        {/* Quick Reference Cheatsheet */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FileText size={20} /> Quick Reference
          </h2>
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left p-3 text-dark-200 font-medium">Technique</th>
                    <th className="text-left p-3 text-dark-200 font-medium">Formula</th>
                    <th className="text-left p-3 text-dark-200 font-medium">Effect</th>
                    <th className="text-left p-3 text-dark-200 font-medium">Typical Range</th>
                  </tr>
                </thead>
                <tbody>
                  {CHEATSHEET.map((row, i) => (
                    <tr key={i} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.color }} />
                          <span className="font-semibold text-white">{row.technique}</span>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-xs" style={{ color: row.color }}>{row.formula}</td>
                      <td className="p-3 text-dark-100">{row.effect}</td>
                      <td className="p-3 text-dark-200 text-xs">{row.strength}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Decision Guide */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Lightbulb size={20} /> Which Regularization Should I Use?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {DECISION_GUIDE.map((item, i) => (
              <div key={i} className="glass-card rounded-xl p-4 hover:bg-white/3 transition-colors">
                <div className="text-xs text-dark-300 uppercase font-bold mb-1">Scenario</div>
                <div className="text-sm font-semibold text-white mb-2">{item.scenario}</div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-dark-300">Recommended:</span>
                  <span className="text-xs font-bold text-ink bg-ink/5 px-2 py-0.5 rounded">{item.recommended}</span>
                </div>
                <p className="text-xs text-dark-200">{item.reason}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Common Mistakes */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle size={20} className="text-[#c46a4a]" /> Common Mistakes
          </h2>
          <div className="space-y-3">
            {COMMON_MISTAKES.map((item, i) => (
              <div key={i} className="glass-card rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle size={16} className="text-[#c46a4a]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-white mb-1">{item.mistake}</h3>
                    <p className="text-xs text-dark-200 mb-2">{item.why}</p>
                    <div className="flex items-start gap-2 bg-green-500/5 rounded-lg p-2">
                      <span className="text-[#7a9b76] text-xs font-bold shrink-0">Fix:</span>
                      <span className="text-xs text-dark-100">{item.fix}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Key Formulas */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Code size={20} /> Key Formulas
          </h2>
          <div className="glass-card rounded-xl p-6 space-y-4">
            <FormulaBlock
              name="Bias-Variance Decomposition"
              formula="E[(y - ŷ)²] = Bias²(ŷ) + Var(ŷ) + σ²"
              desc="Total error = reducible bias + reducible variance + irreducible noise"
            />
            <FormulaBlock
              name="L1 Regularized Loss"
              formula="J(θ) = L(θ) + λ Σᵢ |θᵢ|"
              desc="Loss + absolute value of parameters weighted by λ"
            />
            <FormulaBlock
              name="L2 Regularized Loss"
              formula="J(θ) = L(θ) + λ/2 Σᵢ θᵢ²"
              desc="Loss + squared parameters weighted by λ/2"
            />
            <FormulaBlock
              name="Elastic Net"
              formula="J(θ) = L(θ) + λ[α Σ|θᵢ| + (1-α)/2 Σθᵢ²]"
              desc="Combined L1 + L2 with mixing ratio α"
            />
            <FormulaBlock
              name="Dropout (Inverted)"
              formula="ĥ = (m ⊙ h) / (1-p), where m ~ Bernoulli(1-p)"
              desc="Scale active neurons by 1/(1-p) during training"
            />
            <FormulaBlock
              name="Weight Decay Update"
              formula="θ ← θ(1 - ηλ) - η∇L(θ)"
              desc="Decay weights by factor (1-ηλ) before gradient step"
            />
          </div>
        </section>

        {/* Glossary */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Library size={20} /> Glossary
          </h2>
          <div className="glass-card rounded-xl p-4">
            <GlossaryPage />
          </div>
        </section>

        {/* Further Reading */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <BookOpen size={20} /> Further Reading
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { title: 'Dropout: A Simple Way to Prevent Neural Networks from Overfitting', author: 'Srivastava et al., 2014', type: 'Paper' },
              { title: 'Decoupled Weight Decay Regularization (AdamW)', author: 'Loshchilov & Hutter, 2019', type: 'Paper' },
              { title: 'Deep Learning Book - Chapter 7: Regularization', author: 'Goodfellow, Bengio, Courville', type: 'Book' },
              { title: 'Regularization for Machine Learning (Stanford CS229)', author: 'Andrew Ng', type: 'Course' },
              { title: 'An Overview of Regularization Techniques in Deep Learning', author: 'Various authors', type: 'Survey' },
              { title: 'Understanding the Bias-Variance Tradeoff', author: 'Scott Fortmann-Roe', type: 'Article' },
            ].map((item, i) => (
              <div key={i} className="glass-card rounded-xl p-4 hover:bg-white/3 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-ink/5 flex items-center justify-center shrink-0">
                    {item.type === 'Paper' ? <FileText size={14} className="text-ink" /> :
                     item.type === 'Book' ? <BookOpen size={14} className="text-purple-400" /> :
                     item.type === 'Course' ? <Video size={14} className="text-[#7a9b76]" /> :
                     <ExternalLink size={14} className="text-cyan-400" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-dark-300 mt-0.5">{item.author}</p>
                    <span className="text-[10px] text-dark-300 bg-dark-600 px-1.5 py-0.5 rounded mt-1 inline-block">{item.type}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function FormulaBlock({ name, formula, desc }: { name: string; formula: string; desc: string }) {
  return (
    <div className="border-l-2 border-ink/25 pl-4">
      <div className="text-sm font-bold text-white">{name}</div>
      <div className="font-mono text-sm text-ink bg-dark-800/50 rounded px-3 py-2 my-1 inline-block">{formula}</div>
      <div className="text-xs text-dark-200">{desc}</div>
    </div>
  );
}
