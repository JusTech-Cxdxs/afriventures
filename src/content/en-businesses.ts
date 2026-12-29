import type { BusinessPage, Link, Picture } from "./types";

// The five business pages. Every fact comes from the approved content and the corporate film.

const picture = (name: string, alt: string): Picture => ({ src: `/images/${name}.jpg`, alt });
const enquire = (about: string, label: string): Link => ({ label, href: `/contact?about=${about}` });

export const businessPages: BusinessPage[] = [
  {
    slug: "agro-inputs",
    family: "Agriculture",
    title: "Agro Inputs",
    description: "Seeds, fertilizers, crop protection, tractors and farm implements from Afri Ventures, with blending plants in Nigeria and Cameroon.",
    intro:
      "A one-stop shop for the needs of farmers. Agro inputs is one of the three pillars of our agriculture business, with agro processing and agro commodities, empowering farmers and helping to ensure food security.",
    picture: picture("tractor-ploughing", "A red tractor ploughing a field"),
    layout: "rows",
    sections: [
      {
        id: "hybrid-seeds",
        title: "Hybrid Seeds",
        text: ["We supply premium planting seeds through global partners."],
        pictures: [picture("afcott-farmer-programme", "Farmers at an Afcott Nigeria seed distribution in front of stacked sacks")],
      },
      {
        id: "crop-nutrition",
        title: "Crop Nutrition",
        text: ["We offer tailored fertilizer solutions to farmers, under our own brand."],
        pictures: [picture("farmer-training", "Farmers listening to a trainer standing next to bags of fertilizer")],
      },
      {
        id: "fertilizers",
        title: "Fertilizers",
        text: ["A full range of fertilizers under our own brand, made at our blending plants in Sagamu, Nigeria, and Douala, Cameroon."],
        list: { title: "Our range includes", items: ["NPK 12:12:12 Kieserite", "NPK 20:10:10", "NPK 15:15:15", "Muriate of Potash", "Urea 46%"] },
        pictures: [picture("fertilizer-blending-plant", "A worker at a fertilizer blending plant beside a large heap of fertilizer")],
      },
      {
        id: "crop-protection",
        title: "Crop Protection",
        text: [
          "Our agrochemical plant in Sagamu, Nigeria, formulates crop protection products. We also import and distribute agrochemicals, including Springfield products.",
        ],
        pictures: [
          picture("agrochemical-plant", "Mixing vessels and pipework inside the agrochemical plant"),
          picture("agrochemical-laboratory", "Staff in white coats working in the agrochemical laboratory"),
          picture("crop-protection-filling-line", "Bottles with red caps on a filling line"),
        ],
      },
      {
        id: "farm-mechanization",
        title: "Farm Mechanization",
        text: [
          "We assemble modern tractors in partnership with Mahindra & Mahindra, at a dedicated tractor assembly plant.",
          "Expert technicians, a training centre and spare parts available nationwide stand behind every machine.",
        ],
        pictures: [picture("tractor-training-centre", "Technicians in white coats in a lesson at the tractor training centre")],
      },
      {
        id: "farm-implements",
        title: "Farm Implements",
        text: ["Implements assembled in partnership with Mahindra & Mahindra, with spare parts support nationwide."],
        pictures: [picture("farm-implements-assembly", "Rows of newly assembled red power tillers")],
      },
      {
        id: "organic-farming",
        title: "Organic farming",
        text: ["Through Afcott Nigeria Limited we lead in organic farming, certified by Ecocert SA for authenticity from seed to harvest."],
        certificates: [
          { name: "Ecocert Organic Standard", note: "For export to Great Britain and the European Union. Certificate dated March 2024." },
          { name: "USDA National Organic Program", note: "Certificate dated March 2024." },
        ],
      },
    ],
    where: [
      { place: "Sagamu, Nigeria", what: "Fertilizer blending plant and agrochemical plant" },
      { place: "Douala, Cameroon", what: "Fertilizer blending plant" },
    ],
    contact: { title: "Talk to our farm inputs team", text: "Farmers, distributors and suppliers are welcome.", link: enquire("agro-inputs", "Make an enquiry") },
  },
  {
    slug: "agro-processing",
    family: "Agriculture",
    title: "Agro Processing",
    description: "Oil mills, feed mill, cashew and sesame processing and the Sunola food park: how Afri Ventures adds value in Africa.",
    intro: "Empowering Africa through local production: oil, animal feed, cashew, sesame and foods for households across Africa.",
    picture: picture("afcott-cashew-building", "The Afcott Cashew factory seen from above"),
    layout: "rows",
    sections: [
      {
        id: "oil-mill",
        title: "Oil Mill",
        text: [
          "At our oil mills in Zaria and Yola we produce premium soya and vegetable oil.",
          "Advanced technology and high quality standards have made us a preferred choice in the region. Company: Sunseed Nig. Ltd.",
        ],
        pictures: [
          picture("oil-quality-check", "A technician checking a sample of oil in a glass beaker"),
          picture("mill-control-room", "Screens in a mill control room showing the production line"),
        ],
      },
      {
        id: "feed-mill",
        title: "Feed Mill",
        text: ["Our automated feed mill produces poultry and cattle feed, formulated by experts."],
        enquire: enquire("agro-processing", "Ask about animal feed"),
      },
      {
        id: "cashew-processing",
        title: "Cashew Processing",
        text: [
          "Afcott Cashew in Yamoussoukro, Côte d'Ivoire, is a leading processor of raw cashews, supporting 4,000+ additional jobs.",
          "New facilities in India and Vietnam prepare us to meet growing world demand for cashew.",
        ],
        certificates: [
          { name: "BRCGS Food Safety", note: "Grade AA+" },
          { name: "Halal", note: "Certified" },
          { name: "Sedex", note: "4-pillar audit" },
          { name: "FDA Food Safety Modernization Act", note: "Compliance" },
        ],
        pictures: [
          picture("cashew-packing", "Two workers in yellow stacking packed cashew kernels"),
          picture("cashew-kernels-cartons", "Cartons of Afri Ventures cashew kernels, product of Ivory Coast"),
          picture("cashew-machinery", "Cashew processing machinery in the factory"),
        ],
      },
      {
        id: "sesame-processing",
        title: "Sesame Processing",
        text: ["We run modern sesame processing facilities in Nigeria and Mozambique, for quality and efficiency."],
        pictures: [picture("sesame-processing-plant", "Sacks of sesame stacked beside processing machinery")],
      },
      {
        id: "sunola-food-park",
        title: "Sunola Food Park",
        text: [
          "Sunola Foods runs an oil-bottling plant and a food park. It is a top-tier consumer goods company, producing sugar, rice and milk powder.",
        ],
        pictures: [
          picture("sunola-bottling-line", "Staff at work on the Sunola oil bottling line"),
          picture("sunola-oil", "Sunola soya oil being poured into a cooking pan"),
        ],
      },
      {
        id: "multigrain-processing",
        title: "Multigrain Processing",
        enquire: enquire("agro-processing", "Ask about multigrain processing"),
      },
      {
        id: "culinary-ingredients",
        title: "Culinary Ingredients",
        text: ["We produce sugar cubes and pack a range of culinary ingredients for households across Africa."],
        enquire: enquire("agro-processing", "Ask about culinary ingredients"),
      },
    ],
    where: [
      { place: "Zaria and Yola, Nigeria", what: "Oil mills" },
      { place: "Yamoussoukro, Côte d'Ivoire", what: "Cashew processing by Afcott Cashew" },
      { place: "Nigeria and Mozambique", what: "Sesame processing" },
      { place: "India and Vietnam", what: "New cashew facilities" },
    ],
    contact: { title: "Talk to our processing team", text: "Buyers, distributors and suppliers are welcome.", link: enquire("agro-processing", "Make an enquiry") },
  },
  {
    slug: "agro-commodities",
    family: "Agriculture",
    title: "Agro Commodities",
    description: "Afri Ventures exports cashew, cocoa, oil seeds, pulses, sesame and coffee, with strict standards from farm to global markets.",
    intro:
      "A trusted global exporter of premium agricultural products. Strict international standards, a state-of-the-art warehouse and a seamless supply chain take quality commodities from farm to global markets.",
    picture: picture("warehouse-racking", "Tall racks of bagged produce in a warehouse, with a forklift"),
    layout: "cards",
    sections: [
      { id: "raw-cashew-nuts", title: "Raw Cashew Nuts", pictures: [picture("cashew-fruit", "A red cashew fruit and nut on the tree")], enquire: enquire("agro-commodities", "Ask about raw cashew nuts") },
      { id: "cocoa", title: "Cocoa", pictures: [picture("cocoa-beans", "Cocoa beans being turned as they dry in the sun")], enquire: enquire("agro-commodities", "Ask about cocoa") },
      { id: "sesame", title: "Sesame", pictures: [picture("sesame-processing-plant", "Sacks of sesame stacked beside processing machinery")], enquire: enquire("agro-commodities", "Ask about sesame") },
      { id: "oil-seeds", title: "Oil Seeds", enquire: enquire("agro-commodities", "Ask about oil seeds") },
      { id: "pulses", title: "Pulses", enquire: enquire("agro-commodities", "Ask about pulses") },
      { id: "coffee-beans", title: "Coffee Beans", enquire: enquire("agro-commodities", "Ask about coffee beans") },
    ],
    where: [{ place: "Farm to global markets", what: "Export with strict international standards" }],
    contact: { title: "Talk to our commodities team", text: "International buyers and suppliers are welcome.", link: enquire("agro-commodities", "Make an enquiry") },
  },
  {
    slug: "mobility-solutions",
    family: "Mobility",
    title: "Mobility Solutions",
    description: "Vehicle assembly, multi-brand showrooms, workshops, spare parts and tyres from Afri Ventures in Nigeria, Cameroon and the Gulf.",
    intro: "Vehicles engineered for African roads: assembled, sold and kept running, with a market-leading position in commercial vehicles.",
    picture: picture("vans-assembled", "A line of newly assembled white light trucks"),
    layout: "rows",
    sections: [
      {
        id: "assembly",
        title: "Assembly plant",
        text: ["We assemble world-class brands. From assembly to painting to inspection, our plant holds high quality standards at every step."],
        pictures: [
          picture("truck-assembly-line", "Truck chassis in a row on the assembly line"),
          picture("assembly-hall", "The assembly hall with a truck on the line"),
        ],
      },
      {
        id: "commercial-vehicles",
        title: "Commercial Vehicles",
        text: [
          "Multi-brand showrooms across Nigeria and Cameroon, with Sinotruk (CNHTC), Isuzu, Foton and Tata commercial vehicles.",
        ],
        pictures: [
          picture("isuzu-trucks-yard", "Isuzu trucks and pickups lined up in a yard"),
          picture("commercial-vehicles-yard", "A row of new white light trucks"),
        ],
      },
      {
        id: "passenger-vehicles",
        title: "Passenger Vehicles",
        text: ["Passenger vehicles, including Soueast SUVs, in our showrooms."],
        pictures: [picture("suv-showroom", "A blue Soueast S07 in a showroom")],
      },
      {
        id: "motorcycles",
        title: "Motorcycles",
        text: ["We distribute Hero motorcycles across the GCC region, with a full range of auto parts through a strong dealer network."],
        pictures: [
          picture("hero-motorcycles-riders", "Delivery riders on Hero motorcycles outside a showroom"),
          picture("hero-technician-training", "Technicians in a training session around a motorcycle engine"),
        ],
      },
      {
        id: "workshops",
        title: "Workshops & Service Centres",
        text: ["Multi-brand workshops and service centres, with spare parts available nationwide."],
        pictures: [
          picture("workshop", "A technician working on a vehicle in the workshop"),
          picture("truck-on-lift", "A light truck raised on a workshop lift"),
          picture("technician", "A smiling technician giving a thumbs up under a vehicle"),
        ],
      },
      {
        id: "spares-and-accessories",
        title: "Spares & Accessories",
        text: ["A wide selection of auto accessories and after-sales parts for customers nationwide, including Bosch, NGK and KYB products."],
        pictures: [
          picture("diagnostics-technician", "A technician at a diagnostics screen"),
          picture("diesel-test-bench", "A technician at a diesel injection test bench"),
        ],
      },
      {
        id: "tyres",
        title: "Tyres",
        text: ["Premium tyres for passenger and commercial vehicles, chosen for quality, durability and performance on every terrain. Our shops carry the Bridgestone and Firestone names."],
        pictures: [
          picture("tyre-showroom", "Customers in a Bridgestone tyre showroom"),
          picture("tyre-shop-front", "A tyre shop front with Bridgestone and Firestone signs"),
          picture("tyre-warehouse", "A warehouse full of truck tyres"),
        ],
      },
    ],
    where: [
      { place: "Nigeria and Cameroon", what: "Multi-brand showrooms" },
      { place: "Isolo, Lagos", what: "Vehicle assembly" },
      { place: "GCC region", what: "Hero motorcycles and auto parts" },
    ],
    contact: { title: "Talk to our mobility team", text: "For vehicles, fleets, service, parts and tyres.", link: enquire("mobility", "Make an enquiry") },
  },
  {
    slug: "other-ventures",
    family: "Diversified",
    title: "Other Ventures",
    description: "Industrial chemicals, affordable medicines, captive insurance and joint ventures of Afri Ventures.",
    intro: "Beyond agriculture and mobility: industrial chemicals, healthcare, captive insurance and joint ventures with international partners.",
    picture: picture("mitsubishi-on-road", "A silver Mitsubishi vehicle on a rocky road"),
    layout: "rows",
    sections: [
      {
        id: "industrial-chemicals",
        title: "Industrial Chemicals",
        text: ["We are a major player in industrial chemicals, serving a range of sectors."],
        list: { title: "Sectors we serve", items: ["Foam", "Cosmetics", "Tanneries", "Refineries", "Paint"] },
        pictures: [picture("chemicals-warehouse", "Racks of goods in the chemicals warehouse")],
      },
      {
        id: "healthcare",
        title: "Healthcare",
        text: ["We provide affordable medicines for Nigeria, focused on specialised therapeutic segments."],
        pictures: [
          picture("pharmacy", "Patients waiting at a pharmacy window"),
          picture("medicine-store", "A pharmacist arranging medicines on shelves"),
        ],
      },
      {
        id: "captive-insurance",
        title: "Captive Insurance",
        text: [
          "A group-owned captive insurance company in the Isle of Man, Afri Ventures Insurance Limited, runs the group's insurance programme. Marsh is named with it in our corporate film.",
        ],
        enquire: enquire("other-ventures", "Ask about captive insurance"),
      },
      {
        id: "joint-ventures",
        title: "Joint Ventures",
        text: ["With CFAO, a Toyota group company, we bring the Mitsubishi range of vehicles to Nigeria, through the Massilia Motors showroom."],
        pictures: [picture("mitsubishi-showroom", "Two Mitsubishi vehicles on display in a bright showroom")],
        enquire: enquire("partner", "Discuss a partnership"),
      },
    ],
    where: [
      { place: "Nigeria", what: "Medicines, and Mitsubishi vehicles with CFAO" },
      { place: "Isle of Man", what: "Captive insurance" },
    ],
    contact: { title: "Talk to our ventures team", text: "Customers, suppliers and partners are welcome.", link: enquire("other-ventures", "Make an enquiry") },
  },
];
