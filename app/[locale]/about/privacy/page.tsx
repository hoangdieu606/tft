import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

function AboutPrivacyPage() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 text-base text-gray-300 leading-relaxed">
      {/* About Section */}
      <section className="mb-12">
        <h1 className="text-3xl font-bold text-gray-300 mb-4">About</h1>
        <p className="mb-4">
          Welcome to <strong>tftguide.org</strong>, your source for in-depth
          guides, tips, and strategies to conquer{" "}
          <strong>Teamfight Tactics (TFT)</strong>. We are passionate about
          helping players from beginners to experts improve their skills, build
          powerful team compositions, and achieve higher ranks in every TFT set.
        </p>
        <p className="mb-4">
          Our website focuses on delivering high-quality content — from team
          composition guides, gold management tips, to the latest updates on
          meta shifts and patches. All content is created by a team of TFT
          enthusiasts with the goal of providing a valuable and enjoyable
          experience for the community.
        </p>
      </section>

      {/* Privacy Policy Section */}
      <section>
        <h1 className="text-3xl font-bold text-gray-300 mb-4">
          Privacy Policy
        </h1>
        <p className="mb-4">
          At tftguide.org, we are committed to protecting your privacy. This
          Privacy Policy explains how we collect, use, and safeguard your
          information when you access our website.
        </p>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          1. Information We Collect
        </h2>
        <div className="mb-4">
          We may collect non-personally identifiable information such as:
          <ul className="list-disc pl-6">
            <li>
              Usage Data: Information about how you interact with the website,
              including pages you visit and access times.
            </li>
            <li>
              Device Information: Browser type, IP address, and other device
              details to improve user experience.
            </li>
            <li>
              Cookies: We use cookies to analyze traffic and deliver relevant
              advertisements (if applicable). You can disable cookies in your
              browser settings.
            </li>
          </ul>
        </div>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          2. How We Use Your Information
        </h2>
        <div className="mb-4">
          The information we collect may be used to:
          <ul className="list-disc pl-6">
            <li>Improve website content and overall user experience.</li>
            <li>
              Analyze data to better understand TFT player trends and
              preferences.
            </li>
            <li>
              Display relevant advertisements through partners such as Google
              AdSense (if applicable).
            </li>
          </ul>
        </div>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          3. Information Sharing
        </h2>
        <p className="mb-4">
          We do not sell or share your personal information with third parties,
          except as required to comply with the law or provide services (e.g.,
          advertising partners such as Google AdSense). These partners are also
          required to follow strict privacy and security standards.
        </p>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          4. Data Security
        </h2>
        <p className="mb-4">
          We implement security measures to protect your data. However, no
          method of online transmission or storage is 100% secure. We encourage
          you to take personal security precautions when accessing the internet.
        </p>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          5. Contact Us
        </h2>
        <p className="leading-relaxed">
          If you have any questions about this Privacy Policy, please contact us
          at Email:{" "}
          <a
            href="mailto:hoquocdieu@gmail.com"
            className="text-blue-600 hover:underline"
          >
            hoquocdieu@gmail.com
          </a>
        </p>
        <p>Thank you for being part of tftguide.org!</p>
      </section>
    </div>
  );
}

export default AboutPrivacyPage;
