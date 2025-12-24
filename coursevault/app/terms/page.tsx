export default function TermsPage() {
  return (
    <div className="page-container py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-semibold text-foreground mb-6">Terms of Service</h1>
        
        <div className="prose prose-slate dark:prose-invert max-w-none space-y-4 text-muted-foreground">
          <p className="text-base">
            Last updated: {new Date().toLocaleDateString()}
          </p>
          
          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Agreement to Terms</h2>
            <p>
              By accessing or using CourseVault, you agree to be bound by these Terms of Service 
              and all applicable laws and regulations. If you do not agree with any of these terms, 
              you are prohibited from using this platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Use License</h2>
            <p>
              Permission is granted to temporarily access CourseVault for personal, non-commercial 
              use only. This license does not include:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Modifying or copying materials</li>
              <li>Using materials for commercial purposes</li>
              <li>Removing copyright or proprietary notations</li>
              <li>Transferring materials to another person</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">User Responsibilities</h2>
            <p>
              You are responsible for:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Ensuring uploaded materials do not violate copyright or intellectual property rights</li>
              <li>Providing accurate information about uploaded materials</li>
              <li>Not uploading illegal, harmful, or inappropriate content</li>
              <li>Respecting the academic integrity of the platform</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Content Moderation</h2>
            <p>
              We reserve the right to remove any content that violates these terms or is reported 
              as inappropriate. Users may report materials that violate copyright, are low quality, 
              or are otherwise inappropriate.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Disclaimer</h2>
            <p>
              The materials on CourseVault are provided on an "as is" basis. We make no warranties, 
              expressed or implied, and hereby disclaim all warranties including, without limitation, 
              implied warranties of merchantability or fitness for a particular purpose.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">Contact Us</h2>
            <p>
              If you have questions about these Terms of Service, please contact us at 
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

