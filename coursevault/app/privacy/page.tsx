export default function PrivacyPage() {
  return (
    <div className="page-container py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-semibold text-foreground mb-6">Privacy Policy</h1>
        
        <div className="prose prose-slate dark:prose-invert max-w-none space-y-4 text-muted-foreground">
          <p className="text-base">
            Last updated: {new Date().toLocaleDateString()}
          </p>
          
          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Introduction</h2>
            <p>
              CourseVault ("we", "our", or "us") is committed to protecting your privacy. 
              This Privacy Policy explains how we collect, use, and safeguard your information 
              when you use our platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Information We Collect</h2>
            <p>
              We collect information that you provide directly to us, including:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Account information (email address, display name if provided)</li>
              <li>Uploaded materials and associated metadata</li>
              <li>Usage data and interactions with the platform</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">How We Use Your Information</h2>
            <p>
              We use the information we collect to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide and maintain our service</li>
              <li>Process and display uploaded materials</li>
              <li>Improve user experience and platform performance</li>
              <li>Respond to your inquiries and support requests</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Data Security</h2>
            <p>
              We implement appropriate technical and organizational measures to protect your 
              personal information. However, no method of transmission over the internet is 
              100% secure. We encourage you to use strong passwords and keep your account details safe.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Data Retention</h2>
            <p>
              We retain your information for as long as your account is active or as needed to provide 
              services and meet legal obligations. You may request deletion of your account data at any time.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy, please contact us at 
              <a href="mailto:uskh00001@uni-saarland.de" className="text-primary hover:underline ml-1">
                uskh00001@uni-saarland.de
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

