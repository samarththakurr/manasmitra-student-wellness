export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <a href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Back to Home</a>
      </div>
      <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight mb-2">Terms of Service</h1>
      <p className="text-muted-foreground mb-8">Please read these terms carefully before using Manasmitra.</p>

      <div className="prose prose-slate max-w-none">
        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Use of Service</h2>
        <p className="text-muted-foreground leading-relaxed">
          Manasmitra provides mental wellness support and educational content. It is not a substitute for
          professional medical advice, diagnosis, or treatment. In case of emergency, contact your local
          emergency number immediately.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Accounts & Conduct</h2>
        <p className="text-muted-foreground leading-relaxed">
          You are responsible for activity on your account and agree to use the platform respectfully and
          lawfully. We may suspend access in case of misuse or policy violations.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Content</h2>
        <p className="text-muted-foreground leading-relaxed">
          Educational resources are provided as-is, without warranties. We may update or remove content
          to improve quality and safety.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Limitation of Liability</h2>
        <p className="text-muted-foreground leading-relaxed">
          To the fullest extent permitted by law, Manasmitra shall not be liable for any indirect or
          consequential damages arising out of your use of the platform.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Contact</h2>
        <p className="text-muted-foreground leading-relaxed">
          For questions about these terms, please <a href="/contact" className="text-primary underline underline-offset-4 hover:text-primary/80 transition-colors">contact us</a>.
        </p>
      </div>
    </div>
  );
}