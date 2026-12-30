import { pictures as p } from "./pictures";
import type { ContentPage, Link } from "./types";

// The five business pages. Every fact comes from the approved content and the corporate film.

const enquire = (about: string, label: string): Link => ({ label, href: `/contact#${about}` });

export const businessPages: ContentPage[] = [
  {
    slug: "agro-inputs",
    family: "Agriculture",
    title: "Agro Inputs",
    description: "Seeds, fertilizers, crop protection, tractors and farm implements from Afri Ventures, with blending plants in Nigeria and Cameroon.",
    intro: "Everything a farm needs, from one partner. Agro inputs is the first pillar of our agriculture business: we empower farmers and help to ensure food security.",
    hero: [p.sagamuDay, p.tractor, p.blendingPlant],
    sections: [
      {
        id: "journey",
        layout: "journey",
        title: "From seed to harvest",
        steps: [
          { title: "Sow", text: "Premium planting seeds through global partners." },
          { title: "Feed", text: "Fertilizers under our own brand, blended in Nigeria and Cameroon." },
          { title: "Protect", text: "Crop protection products formulated at Sagamu." },
          { title: "Work", text: "Tractors and implements assembled with Mahindra & Mahindra." },
          { title: "Harvest", text: "Organic crops certified from seed to harvest." },
        ],
      },
      {
        id: "seeds-and-nutrition",
        layout: "duo",
        title: "Seeds and crop nutrition",
        items: [
          { id: "hybrid-seeds", title: "Hybrid Seeds", text: "A good season starts with good seed. We supply premium planting seeds through global partners.", pictures: [p.farmerProgramme] },
          { id: "crop-nutrition", title: "Crop Nutrition", text: "We match fertilizer to the farmer: tailored solutions, under our own brand.", pictures: [p.farmerTraining] },
        ],
      },
      {
        id: "fertilizers",
        layout: "figure",
        title: "Fertilizers",
        figure: { value: "2", text: "blending plants, in Sagamu, Nigeria, and Douala, Cameroon." },
        text: ["We make a full range of fertilizers under our own brand."],
        list: { title: "Our range includes", items: ["NPK 12:12:12 Kieserite", "NPK 20:10:10", "NPK 15:15:15", "Muriate of Potash", "Urea 46%"] },
        pictures: [p.blendingPlant],
      },
      {
        id: "crop-protection",
        layout: "split",
        title: "Crop Protection",
        text: [
          "Healthy crops need protection. Our agrochemical plant in Sagamu formulates it.",
          "We also import and distribute agrochemicals, including Springfield products.",
        ],
        pictures: [p.chemicalPlant, p.springfield, p.chemicalLab, p.fillingLine],
      },
      {
        id: "farm-mechanization", logos: ["Mahindra"],
        layout: "wide",
        title: "Farm Mechanization",
        text: ["We assemble modern tractors with Mahindra & Mahindra at a dedicated plant. Expert technicians, a training centre and spare parts nationwide keep them working."],
        pictures: [p.mahindra, p.trainingCentre],
      },
      {
        id: "farm-implements",
        layout: "split",
        title: "Farm Implements",
        text: ["Implements assembled with Mahindra & Mahindra and supported with spare parts across the country."],
        pictures: [p.implements],
      },
      {
        id: "organic-farming",
        layout: "quiet",
        title: "Organic farming",
        text: ["Through Afcott Nigeria Limited we lead in organic farming, certified by Ecocert SA for authenticity from seed to harvest."],
        certificates: ["Ecocert Organic Standard", "USDA National Organic Program"],
      },
      // From the old website, to confirm with the client (material/OLD-WEBSITE.md, part B). Hidden until then.
      {
        id: "to-confirm", hidden: true, confirmed: false,
        layout: "rows",
        title: "Our suppliers",
        items: [
          { id: "suppliers", title: "Crop protection and other suppliers", text: "Anhui Jiuyi Agriculture; Anhui Zhongshan Chemical; Atul; Bharat Insecticide; Coromandel International; Hemani Industries; Heranba Industries; Isagro (Asia) Agrochemicals; Modern Insecticides; Nanjing Red Sun Biochemistry; Nanjing Redsun; Shandong Vicome Greenland; Shandong Weifang Rainbow; United Phosphorus; Zhejiang Xinan; Zhejiang Zhongshan; Mahindra and Mahindra; Nantong Foreign Trade Medicines and Health Products; CT-Technologies (Denmark)." },
        ],
      },
    ],
    where: [
      { place: "Sagamu, Nigeria", what: "Fertilizer blending plant and agrochemical plant" },
      { place: "Douala, Cameroon", what: "Fertilizer blending plant" },
    ],
    contact: { title: "Plan your season with us", text: "Farmers, distributors and suppliers are welcome.", link: enquire("agro-inputs", "Make an enquiry") },
  },
  {
    slug: "agro-processing",
    family: "Agriculture",
    title: "Agro Processing",
    description: "Oil mills, feed mill, cashew and sesame processing and the Sunola food park: how Afri Ventures adds value in Africa.",
    intro: "We turn raw crops into food, feed and export goods, and empower Africa through local production.",
    hero: [p.sunseed, p.cashewBuilding, p.processingLine],
    sections: [
      {
        id: "journey",
        layout: "journey",
        title: "Cashew, from farm to export",
        steps: [
          { title: "Source", text: "Raw cashew nuts come in from the farms." },
          { title: "Process", text: "Afcott Cashew shells and prepares them in Yamoussoukro." },
          { title: "Check", text: "Food safety and ethical standards are audited." },
          { title: "Pack", text: "Kernels are sealed and packed in cartons." },
          { title: "Export", text: "They leave for kitchens around the world." },
        ],
      },
      {
        id: "cashew-processing",
        layout: "figure",
        title: "Cashew Processing",
        figure: { value: "4,000+", text: "additional jobs supported by Afcott Cashew, a leading processor of raw cashews in Côte d'Ivoire." },
        certificates: ["BRCGS Food Safety", "Halal", "Sedex", "FDA Food Safety Modernization Act"],
        pictures: [p.cashewDusk, p.cashewPacking, p.cashewCartons, p.cashewMachinery],
      },
      {
        id: "new-facilities",
        layout: "wide",
        title: "Growing into India and Vietnam",
        text: ["World demand for cashew is rising. New facilities in India and Vietnam are how we meet it."],
        pictures: [p.factoryOpening],
      },
      {
        id: "oil-mill",
        layout: "split",
        title: "Oil Mill",
        text: [
          "Our mills in Zaria and Yola produce premium soya and vegetable oil.",
          "Advanced technology and strict quality standards have made Sunseed Nig. Ltd a preferred choice in the region.",
        ],
        pictures: [p.oilCheck, p.millControl],
      },
      {
        id: "sunola-food-park",
        layout: "split",
        title: "Sunola Food Park",
        text: ["From the plant to the family table. Sunola Foods, a top-tier consumer goods company, runs an oil-bottling plant and a food park producing sugar, rice and milk powder."],
        pictures: [p.bottling, p.sunolaOil],
      },
      {
        id: "sesame-processing",
        layout: "wide",
        title: "Sesame Processing",
        text: ["Modern sesame facilities in Nigeria and Mozambique, built for quality and efficiency."],
        pictures: [p.sesame],
      },
      {
        id: "more-processing",
        layout: "duo",
        title: "Feed and grains",
        items: [
          { id: "feed-mill", title: "Feed Mill", text: "Our automated mill produces poultry and cattle feed, formulated by experts.", link: enquire("agro-processing", "Ask about animal feed") },
          { id: "multigrain-processing", title: "Multigrain Processing", text: "Grain is part of our processing business. Ask our team what we can supply.", link: enquire("agro-processing", "Ask about multigrain processing") },
          { id: "culinary-ingredients", title: "Culinary Ingredients", text: "Edible oil, tomato paste, seasoning cubes, sugar cubes and mayonnaise, made in our own units under the Sunola brand.", link: enquire("agro-processing", "Ask about culinary ingredients") },
        ],
      },
    ],
    where: [
      { place: "Zaria and Yola, Nigeria", what: "Oil mills" },
      { place: "Yamoussoukro, Côte d'Ivoire", what: "Cashew processing by Afcott Cashew" },
      { place: "Nigeria and Mozambique", what: "Sesame processing" },
      { place: "India and Vietnam", what: "New cashew facilities" },
    ],
    contact: { title: "Buy from our plants", text: "Buyers, distributors and suppliers are welcome.", link: enquire("agro-processing", "Make an enquiry") },
  },
  {
    slug: "agro-commodities",
    family: "Agriculture",
    title: "Agro Commodities",
    description: "Afri Ventures exports cashew, cocoa, oil seeds, pulses, sesame and coffee, with strict standards from farm to global markets.",
    intro: "African produce, delivered to the world. We are a trusted global exporter of premium agricultural products.",
    hero: [p.cashewSesameCoffee, p.grainsSign, p.cashewCartons],
    sections: [
      {
        id: "journey",
        layout: "journey",
        title: "From farm to global market",
        steps: [
          { title: "Farm", text: "Good produce starts with the farmers we work with." },
          { title: "Source", text: "We buy and gather the harvest." },
          { title: "Check", text: "Every lot is held to strict international standards." },
          { title: "Store", text: "Our state-of-the-art warehouse keeps it in condition." },
          { title: "Ship", text: "A seamless supply chain takes it to buyers worldwide." },
        ],
      },
      {
        id: "what-we-export",
        layout: "cards",
        title: "What we export",
        items: [
          { id: "raw-cashew-nuts", title: "Raw Cashew Nuts", text: "From the tree to the buyer, with cashew expertise of our own.", pictures: [p.cashewFruit], link: enquire("agro-commodities", "Ask about raw cashew nuts") },
          { id: "cocoa", title: "Cocoa", text: "Cocoa beans for international buyers.", pictures: [p.cocoa], link: enquire("agro-commodities", "Ask about cocoa") },
          { id: "sesame", title: "Sesame", text: "Processed in our own facilities in Nigeria and Mozambique.", pictures: [p.sesame], link: enquire("agro-commodities", "Ask about sesame") },
          { id: "oil-seeds", title: "Oil Seeds", text: "Tell us the seed, grade and quantity you need.", link: enquire("agro-commodities", "Ask about oil seeds") },
          { id: "pulses", title: "Pulses", text: "Tell us the variety and quantity you need.", link: enquire("agro-commodities", "Ask about pulses") },
          { id: "coffee-beans", title: "Coffee Beans", text: "Coffee beans for international buyers.", link: enquire("agro-commodities", "Ask about coffee beans") },
        ],
      },
      {
        id: "warehouse",
        layout: "wide",
        title: "Built to move volume",
        text: ["A state-of-the-art warehouse and strict standards protect quality between the farm and the port."],
        pictures: [p.warehouse],
      },
    ],
    contact: { title: "Source from Africa with us", text: "International buyers and suppliers are welcome.", link: enquire("agro-commodities", "Make an enquiry") },
  },
  {
    slug: "mobility-solutions",
    family: "Mobility",
    title: "Mobility Solutions",
    description: "Vehicle assembly, multi-brand showrooms, workshops, spare parts and tyres from Afri Ventures in Nigeria, Cameroon and the Gulf.",
    intro: "We assemble vehicles for African roads, sell them and keep them running, and we lead the market in commercial vehicles.",
    hero: [p.assemblyFilm, p.vans, p.workshop],
    sections: [
      {
        id: "journey",
        layout: "journey",
        title: "From assembly to road to service",
        steps: [
          { title: "Assemble", text: "World-class brands are built up in our plant." },
          { title: "Inspect", text: "Painting and inspection hold high standards." },
          { title: "Sell", text: "Multi-brand showrooms in Nigeria and Cameroon." },
          { title: "Service", text: "Workshops and service centres look after them." },
          { title: "Supply", text: "Parts, accessories and tyres keep them moving." },
        ],
      },
      {
        id: "assembly",
        layout: "split",
        title: "Assembly plant",
        text: ["Vehicles engineered for African roads. From assembly to painting to inspection, quality is checked at every step."],
        pictures: [p.assemblyHall, p.truckOnLift],
      },
      {
        id: "commercial-vehicles",
        layout: "wide",
        title: "Commercial Vehicles",
        text: ["Trucks, buses and pickups from Sinotruk (CNHTC), Isuzu, Foton and Tata, in multi-brand showrooms across Nigeria and Cameroon."],
        pictures: [p.isuzuYard, p.commercialYard],
      },
      {
        id: "passenger-vehicles",
        layout: "split",
        title: "Passenger Vehicles",
        text: ["SUVs and cars for family and business, including the Soueast range."],
        pictures: [p.soueastShowroom, p.suv],
      },
      { id: "brands", logos: ["Isuzu", "Foton", "Soueast", "BAIC", "Arcfox", "Sinotruk", "Tata"], layout: "brands", title: "Vehicle brands" },
      {
        id: "motorcycles", logos: ["Hero"],
        layout: "split",
        title: "Motorcycles",
        text: ["We distribute Hero motorcycles across the GCC region, with a full range of auto parts through a strong dealer network."],
        pictures: [p.heroShowroom, p.riders, p.riderTraining],
      },
      {
        id: "workshops",
        layout: "wide",
        title: "Workshops & Service Centres",
        text: ["Multi-brand workshops and service centres, with spare parts available nationwide."],
        pictures: [p.workshop, p.technician],
      },
      {
        id: "parts-and-tyres",
        layout: "duo",
        title: "Parts and tyres",
        items: [
          { id: "spares-and-accessories", logos: ["Bosch", "NGK", "KYB"], title: "Spares & Accessories", text: "Auto accessories and after-sales parts nationwide, including Bosch, NGK and KYB products.", pictures: [p.diagnostics, p.dieselBench] },
          { id: "tyres", logos: ["Bridgestone", "Firestone"], title: "Tyres", text: "Premium tyres for passenger and commercial vehicles, made to last on every terrain. Our shops carry the Bridgestone and Firestone names. In Nigeria we also run tyre service, retreading and training centres.", pictures: [p.tyreShowroom, p.tyreShop, p.tyreWarehouse] },
        ],
      },
      // From the old website, to confirm with the client (material/OLD-WEBSITE.md, part B). Hidden until then.
      {
        id: "to-confirm", hidden: true, confirmed: false,
        layout: "rows",
        title: "More of what we have supplied",
        items: [
          { id: "chevrolet-jmc", title: "Chevrolet and JMC vehicles", text: "Named on the old website, not in the new draft or the video." },
          { id: "more-parts", title: "Tyres, oils and parts", text: "Sailun and Tanza tyres, Valvoline, EXEDY, car batteries and rims." },
          { id: "bridgestone", title: "Bridgestone", text: "Market leader in Nigeria for over 25 years." },
          { id: "hero-gulf", title: "Hero dealers in the Gulf", text: "Obair Trading (Riyadh), Motoconnect Motorcycle Trading (Dubai), Dalson Trading (Doha), Alsa Trading (Manama), Amwaj Zarkha General Trading (Kuwait)." },
        ],
      },
    ],
    where: [
      { place: "Nigeria and Cameroon", what: "Multi-brand showrooms" },
      { place: "Isolo, Lagos", what: "Vehicle assembly" },
      { place: "GCC region", what: "Hero motorcycles and auto parts" },
    ],
    contact: { title: "Put your fleet on the road", text: "For vehicles, fleets, service, parts and tyres.", link: enquire("mobility", "Make an enquiry") },
  },
  {
    slug: "other-ventures",
    family: "Diversified",
    title: "Other Ventures",
    description: "Industrial chemicals, affordable medicines, captive insurance and joint ventures of Afri Ventures.",
    intro: "Four strong businesses beyond farm and road: industrial chemicals, healthcare, captive insurance and joint ventures.",
    hero: [p.mitsubishiRoad, p.pharmacy, p.medicineStore],
    sections: [
      {
        id: "industrial-chemicals",
        layout: "figure",
        title: "Industrial Chemicals",
        figure: { value: "5", text: "industries rely on our supply. We are a major player in industrial chemicals." },
        list: { title: "Sectors we serve", items: ["Foam", "Cosmetics", "Tanneries", "Refineries", "Paint"] },
        pictures: [p.chemicals],
      },
      {
        id: "healthcare",
        layout: "split",
        title: "Healthcare",
        text: ["We represent mid-segment brands and develop our own registration of generic medicines.", "Medicines people can afford. We supply Nigeria, with a focus on specialised therapeutic segments."],
        pictures: [p.pharmacyCounter],
      },
      {
        id: "captive-insurance", logos: ["Marsh"],
        layout: "wide",
        title: "Captive Insurance",
        text: ["Afri Ventures Insurance Limited, our own company in the Isle of Man, runs the group's insurance programme."],
        pictures: [p.insurance],
      },
      {
        id: "joint-ventures", logos: ["CFAO", "Mitsubishi"],
        layout: "split",
        title: "Joint Ventures",
        text: ["With CFAO, a Toyota group company, we bring the Mitsubishi range to Nigeria through Massilia Motors."],
        pictures: [p.mitsubishiCfao, p.mitsubishiShowroom],
        link: enquire("partner", "Discuss a partnership"),
      },
      // From the old website, to confirm with the client (material/OLD-WEBSITE.md, part B). Hidden until then.
      {
        id: "to-confirm", hidden: true, confirmed: false,
        layout: "rows",
        title: "Fish farming",
        items: [
          { id: "fish", title: "Tilapia and shrimp", text: "Fish farming with Danmarin, Denmark." },
        ],
      },
    ],
    where: [
      { place: "Nigeria", what: "Medicines, and Mitsubishi vehicles with CFAO" },
      { place: "Isle of Man", what: "Captive insurance" },
    ],
    contact: { title: "Work with our ventures", text: "Customers, suppliers and partners are welcome.", link: enquire("other-ventures", "Make an enquiry") },
  },
];
