import { taxOfficeDomain } from "./taxOffice";
import { academyDomain } from "./academy";
import { clinicDomain } from "./clinic";

export const domainPacks = {
  tax_office: taxOfficeDomain,
  academy: academyDomain,
  clinic: clinicDomain
};

export const getDomainPack = (domainId: string) => {
  return domainPacks[domainId as keyof typeof domainPacks] || null;
};
