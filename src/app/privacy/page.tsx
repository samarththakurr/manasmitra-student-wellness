export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <a href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Back to Home</a>
      </div>
      <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight mb-2">Privacy Policy</h1>
      <p className="text-muted-foreground mb-8">Your privacy matters to us. This page explains what we collect and how we use it.</p>

      <div className="prose prose-slate max-w-none">
        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Information We Collect</h2>
        <p className="text-muted-foreground leading-relaxed">
          We collect minimal information to provide our services, including account details you provide
          and anonymized usage analytics. Sensitive wellness data is handled with strict confidentiality.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">How We Use Data</h2>
        <p className="text-muted-foreground leading-relaxed">
          Data is used to personalize your experience, provide insights, and improve platform reliability.
          We do not sell your personal information.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Data Security</h2>
        <p className="text-muted-foreground leading-relaxed">
          We use industry-standard safeguards to protect your information. Access is restricted and audited.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Your Choices</h2>
        <p className="text-muted-foreground leading-relaxed">
          You can request data export or deletion at any time by contacting support. Some data may be retained as
          required by law.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-4 text-foreground">Contact</h2>
        <p className="text-muted-foreground leading-relaxed">
          Questions? Visit our <a href="/contact" className="text-primary underline underline-offset-4 hover:text-primary/80 transition-colors">Contact</a> page.
        </p>
      </div>
    </div>
  );
}