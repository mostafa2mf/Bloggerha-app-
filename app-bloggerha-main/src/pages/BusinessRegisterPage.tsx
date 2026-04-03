import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BusinessRegisterForm from "@/components/BusinessRegisterForm";
import FloatingChat from "@/components/FloatingChat";
import BackButton from "@/components/BackButton";

const BusinessRegisterPage = () => {
  return (
    <>
      <Helmet>
        <title>ثبت‌نام بیزینس | بلاگرها</title>
        <meta name="description" content="ثبت‌نام به عنوان بیزینس در پلتفرم بلاگرها و شروع همکاری با اینفلوئنسرها" />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto">
              {/* Back Button */}
              <div className="mb-6">
                <BackButton />
              </div>
              <BusinessRegisterForm />
            </div>
          </div>
        </main>
        <Footer />
        <FloatingChat />
      </div>
    </>
  );
};

export default BusinessRegisterPage;