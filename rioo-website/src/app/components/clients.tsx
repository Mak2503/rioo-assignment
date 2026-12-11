import { existsSync } from "node:fs";
import { join } from "node:path";
import ClientWheel from "./client-wheel";

const clients = [
  {
    name: "Marks and Spencer",
    logo: "marks-and-spencers.webp",
    href: "https://www.marksandspencer.in/",
    description: "is a British retailer offering clothing and accessories for women, men and children, from everyday essentials to occasion wear.",
  },
  {
    name: "Nova IVF",
    logo: "nova-ivf.webp",
    href: "https://www.novaivffertility.com/",
    description: "provides fertility consultations, diagnostics and IVF treatment through a network of clinics across India.",
  },
  {
    name: "Dentsu",
    logo: "dentsu.webp",
    href: "https://www.dentsu.com/in/en",
    description: "is a global agency network that brings together creative, media and customer experience to help brands reach their audiences.",
  },
  {
    name: "RedBus",
    logo: "redbus.png",
    href: "https://www.redbus.in/",
    description: "is an online bus ticketing platform that lets travellers compare routes, operators and departure times before booking a seat.",
  },
  {
    name: "Luft",
    logo: "luft.webp",
    href: "https://luftfans.com/",
    description: "designs ceiling, wall and floor fans, with finishes and forms that make them part of a room’s décor.",
  },
  {
    name: "Klutch Klub",
    logo: "klutch.webp",
    href: "https://discover.lyfskills.com/facilities/4735",
    description: "runs sports venues in Bengaluru where friends and teams can book time for games such as football, box cricket and pickleball.",
  },
  {
    name: "Fossil",
    logo: "fossil.webp",
    href: "https://www.fossil.com/en-in/",
    description: "designs watches, jewellery and leather accessories, drawing on classic watchmaking and vintage American style.",
  },
  {
    name: "Town Bus",
    logo: "townbus.webp",
    href: "https://www.bigbasket.com/pb/town-bus/",
    description: "is GRB’s range of savoury Indian snacks, with familiar favourites such as butter murukku, banana chips and Madras mixture.",
  },
  {
    name: "Kava",
    logo: "kava-life.webp",
    href: "https://kavalife.in/",
    description: "develops plant-based extracts and natural ingredients for products across the food and wellness industries.",
  },
  {
    name: "AbhiBus",
    logo: "abhibus.webp",
    href: "https://www.abhibus.com/",
    description: "helps travellers in India discover intercity bus routes, compare fares and book seats with private and state transport operators.",
  },
  {
    name: "Delta",
    logo: "delta.webp",
    href: "https://www.delta.com/",
    description: "connects travellers across the United States and around the world through its passenger airline network.",
  },
  {
    name: "Groww",
    logo: "groww.webp",
    href: "https://groww.in/",
    description: "is an Indian investing platform where people can explore and invest in stocks, mutual funds and other financial products.",
  },
  {
    name: "HSBC",
    logo: "hsbc.webp",
    href: "https://www.hsbc.bank.in/",
    description: "provides banking and financial services for individuals and businesses, including customers who live or work across borders.",
  },
  {
    name: "Joybean",
    logo: "joybean.webp",
    href: "https://joybeanlife.com/",
    description: "makes athleisure footwear in India, from everyday sneakers and slip-ons to sandals designed for daily wear.",
  },
  {
    name: "OnePlus",
    logo: "oneplus.webp",
    href: "https://www.oneplus.in/",
    description: "makes smartphones, tablets, wearables and audio products that work together through its connected device ecosystem.",
  },
];

export default function Clients() {
  const logoDirectory = join(process.cwd(), "public", "clients");
  const availableClients = clients.filter(({ logo }) => existsSync(join(logoDirectory, logo)));

  return availableClients.length ? <ClientWheel clients={availableClients} /> : null;
}
