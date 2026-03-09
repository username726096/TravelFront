import { useMemo, useState } from "react"
import { Hero } from "../../components/sectionpage/landingpage/hero"
import { LimitedEditions } from "../../components/sectionpage/limitededitionpage/limitededition"
import { Packages } from "../../components/sectionpage/packagepage/package"
import { OurStory } from "../../components/sectionpage/ourstory/ourstory"
import { EnhancedDestinations } from "../../components/sectionpage/destination/destination"
import { LifestylesSpotlights } from "../../components/sectionpage/spotlight/spotlight"
import { ExploreWay } from "../../components/sectionpage/exploreyourways/explore"
import { BestQuality } from "../../components/sectionpage/bestquality/bestquality"
import { Testimonials } from "../../components/sectionpage/testimonials/testimonials"
import { Gallery } from "../../components/sectionpage/ourgalary/ourgalary"
import { WanderWords } from "../../components/sectionpage/wanderwords/wanderwords"
import { Explore } from "../../components/sectionpage/explorepage/explorepage"
import { SectionHome } from "../SectionHome/SectionHome"
import { useAppSelector } from "../../Query/Store/Store"
import { Crudbutton } from "../../Admin/AdminComponents/Buttons/Crudbutton"
import { SectionForm } from "../../Admin/Modals/Section/SectionModal"
import "./homepage.css"
import { useGetAllHomeSlidersQuery } from "../../Query/Slice/HomeSlider/HomeSlider"
import { useGetAllStoryImagesQuery } from "../../Query/Slice/Story/StorySlice"
import { useGetAllLifeStylesQuery } from "../../Query/Slice/LifeStyle/LifeStyleSlice"
import { useGetAllExploresQuery } from "../../Query/Slice/Explore/ExploreSlice"
import { useGetAllItinerariesQuery } from "../../Query/Slice/Itinerary/ItinerarySlice"
import { useGetAllTestimonialsQuery } from "../../Query/Slice/Testimonial/TestimonialSlice"

export const Homepage = () => {
  const [showAddModal, setShowAddModal] = useState(false)

  const sections    = useAppSelector((state) => state.sections.sections)
  const packages    = useAppSelector((state) => state.package.Packages)
  const images      = useAppSelector((state) => state.gallery.Images)
  const blogs       = useAppSelector((state) => state.Blog.Blogs)
  const Experiences = useAppSelector((state) => state.experience.Experiences)

  const { data: sliders      } = useGetAllHomeSlidersQuery()
  const { data: Stories      } = useGetAllStoryImagesQuery()
  const { data: LifeStyle    } = useGetAllLifeStylesQuery()
  const { data: Explores     } = useGetAllExploresQuery()
  const { data: itineraries  } = useGetAllItinerariesQuery()
  const { data: testimonials } = useGetAllTestimonialsQuery()

  const sectionMap = useMemo<Record<string, () => React.ReactNode>>(() => ({
    Hero:                 () => <Hero sliders={sliders ?? []} />,
    LimitedEditions:      () => <LimitedEditions packages={packages ?? []} />,
    Packages:             () => <Packages packages={packages ?? []} />,
    OurStory:             () => <OurStory Stories={Stories ?? []} />,
    Explore:              () => <Explore Experiences={Experiences ?? []} />,
    EnhancedDestinations: () => <EnhancedDestinations packages={packages} />,
    LifestylesSpotlights: () => <LifestylesSpotlights lifeStyles={LifeStyle ?? []} />,
    ExploreWay:           () => <ExploreWay ExploreData={Explores ?? []} />,
    BestQuality:          () => <BestQuality ItenieryData={itineraries ?? []} />,
    Testimonials:         () => <Testimonials Testimonials={testimonials ?? []} />,
    Gallery:              () => <Gallery GalleryHomes={images ?? []} />,
    WanderWords:          () => <WanderWords Blogs={blogs ?? []} />,
  }), [sliders, packages, Stories, Experiences, LifeStyle, Explores, itineraries, testimonials, images, blogs])

  const sortedSections = useMemo(
    () => sections.slice().sort((a, b) => (a.Sequence ?? 0) - (b.Sequence ?? 0)),
    [sections]
  )

  if (sections.length === 0) return null

  const excluded = ["ContactTop", "ContactBottom", "AdventureBegins"]

  return (
    <div className="homepage-container">

      <div className="L-admin-controls" >
        <Crudbutton onClick={() => setShowAddModal(true)} />
      </div>

      {sortedSections.map((section) => {
        const renderer = sectionMap[section.name]
        return (
          <section
            key={section.id}
            id={section.name.replace(/\s+/g, "-").toLowerCase()}
            className="homepage-section"
          >
            {renderer ? (
              renderer()
            ) : !excluded.includes(section.name) ? (
              <SectionHome
                id={section.id}
                text={section.text}
                image={section.imageUrl}
                altText={section.altText}
                name={section.name}
              />
            ) : null}
          </section>
        )
      })}

      {showAddModal && (
        <SectionForm
          item={null as any}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  )
}