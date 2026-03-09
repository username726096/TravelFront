import { Routes, Route, HashRouter, useLocation } from "react-router-dom";
import { Homepage } from "./containerpage/landingpage/homepage";
import { Packages } from "./containerpage/packagespage/packagespage";
import { Details } from "./containerpage/packagespage/detailspage/detialspage";
import { Contacts } from "./containerpage/contactpage/contatspage";
import { WonderWorlds } from "./containerpage/wonderworldspage/wonderworlds";
import { Wonderdetails } from "./containerpage/wonderworldspage/detailsww/wonderdetails";
import { Safari } from "./containerpage/safaripage/safaripage";
import { Gallery } from "./containerpage/gallaryspage/galleryspage";
import { Navbar } from "./components/sectionpage/navigationpage/navbar";
// import { ScrollMenu } from "./components/scrollmenu/menu";
import { Footer } from "./components/sectionpage/footer/footer";
import { Whatsapp } from "./components/whatsapp/whatapps";
import "./App.css";
import { useLazyGetAllPackagesQuery } from "./Query/Slice/Package/PackageSlice";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setPackages } from "./Query/Slice/Package/Package";
import { SplashScreen } from "./components/webpages/Splash/Splash";
import { LoginPage } from "./containerpage/Loginpage/LoginPage";
import { useGetAllGallerysQuery } from "./Query/Slice/Gallery/GallerySlice";
import { setGalleryImage, setGalleryVideo } from "./Query/Slice/Gallery/Gallery";
import { useGetAllBlogsQuery } from "./Query/Slice/Blog/Blogs/BlogSlice";
import { setBlogs } from "./Query/Slice/Blog/Blogs/Blog";
import { useGetAllSectionsQuery } from "./Query/Slice/Section/SectionSlice";
import { setSections } from "./Query/Slice/Section/Section";
import { SnackbarProvider } from "notistack";
import { useGetAllFootersQuery, useGetFooterTextQuery } from "./Query/Slice/Footer/FooterSlice";
import { useGetAllSocialsQuery } from "./Query/Slice/Social/SocialSlice";
import { setFooters, setFooterText, setSocials } from "./Query/Slice/Footer/Footer";
import Errorpage from "./containerpage/Error/Error";
import Jumper from "./components/Jumper/Jumper";
import { useGetAllExperiencesQuery } from "./Query/Slice/Experience/ExperienceSlice";
import { setExperiences } from "./Query/Slice/Experience/Experience";
import { ExperiencesPage } from "./containerpage/ExperiencePage/ExperiencePage";
import { ScrollTop } from "./components/ScrolltoTop/ScrollTop";
import BookingPopup from "./components/FloatMenu/FloatMenu";

function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const isLoginPage = pathname === "/login-travel-admins";
  return (
    <>
      {!isLoginPage && <Navbar />}
      <div style={{paddingTop:!isLoginPage?"5rem":""}}>
      {children}
      </div>
      {!isLoginPage && <BookingPopup />}
      {!isLoginPage && <ScrollTop/>}

      {!isLoginPage && <Footer />}
      {!isLoginPage && <Whatsapp />}

    </>
  );
}

function App() {
  const dispatch = useDispatch();

  const [fetchPackages, { data: packages, isLoading }] = useLazyGetAllPackagesQuery();
  const { data: sections,      isLoading: isSectionsLoading } = useGetAllSectionsQuery();
  const { data: Blogs,         isLoading: isBlogsLoading }    = useGetAllBlogsQuery();
  const { data: GalleryImage }  = useGetAllGallerysQuery(true);
  const { data: GalleryVideo }  = useGetAllGallerysQuery(false);
  const { data: FooterText }    = useGetFooterTextQuery();
  const { data: Social }        = useGetAllSocialsQuery();
  const { data: FooterDetails } = useGetAllFootersQuery();
  const { data: Experiences }   = useGetAllExperiencesQuery();

  useEffect(() => {
    fetchPackages().catch(console.error);
  }, [fetchPackages]);


  useEffect(() => {
    if (packages)      dispatch(setPackages(packages));
    if (sections)      dispatch(setSections(sections));
    if (Blogs)         dispatch(setBlogs(Blogs));
    if (GalleryImage)  dispatch(setGalleryImage(GalleryImage));
    if (GalleryVideo)  dispatch(setGalleryVideo(GalleryVideo));
    if (FooterText)    dispatch(setFooterText(FooterText));
    if (Social)        dispatch(setSocials(Social));
    if (FooterDetails) dispatch(setFooters(FooterDetails));
    if (Experiences)   dispatch(setExperiences(Experiences));
  }, [packages, sections, Blogs, GalleryImage, GalleryVideo, FooterText, Social, FooterDetails, Experiences, dispatch]);

  if (isLoading || isSectionsLoading || isBlogsLoading) return <SplashScreen />;

  return (
    <SnackbarProvider
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      autoHideDuration={3000}
      transitionDuration={500}
      maxSnack={3}
    >
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/"                            element={<Homepage />} />
            <Route path="/packages"                    element={<Packages />} />
            <Route path="/packages/:id"                element={<Details />} />
            <Route path="/contact"                     element={<Contacts />} />
            <Route path="/blog"                        element={<WonderWorlds />} />
            <Route path="/blog-details/:id"            element={<Wonderdetails />} />
            <Route path="/Explore/:id"                 element={<Safari />} />
            <Route path="/gallery"                     element={<Gallery />} />
            <Route path="/Experiences"                     element={<ExperiencesPage />} />

            <Route path="/login-travel-admins" element={<Jumper><LoginPage /></Jumper>} />
            <Route path="/*"                           element={<Errorpage />} />
          </Routes>
        </Layout>
      </HashRouter>
    </SnackbarProvider>
  );
}

export default App;