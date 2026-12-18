import { DETAILED_SERVICES, type ServiceOptionName } from '../../data/servicesData';
import { ServiceFeatureSection } from './ServiceFeatureSection';

interface SingleServiceSectionProps {
  onEnquire: (serviceName: ServiceOptionName) => void;
}

export function PersonalTrainingSection({ onEnquire }: SingleServiceSectionProps) {
  return (
    <ServiceFeatureSection
      service={DETAILED_SERVICES.personalTraining}
      imagePosition="right"
      surface="secondary"
      onEnquire={onEnquire}
    />
  );
}

export function StrengthTrainingSection({ onEnquire }: SingleServiceSectionProps) {
  return (
    <ServiceFeatureSection
      service={DETAILED_SERVICES.strengthTraining}
      imagePosition="left"
      surface="black"
      onEnquire={onEnquire}
    />
  );
}

export function CardioTrainingSection({ onEnquire }: SingleServiceSectionProps) {
  return (
    <ServiceFeatureSection
      service={DETAILED_SERVICES.cardioTraining}
      imagePosition="right"
      surface="secondary"
      onEnquire={onEnquire}
    />
  );
}

export function GroupFitnessSection({ onEnquire }: SingleServiceSectionProps) {
  return (
    <ServiceFeatureSection
      service={DETAILED_SERVICES.groupFitness}
      imagePosition="left"
      surface="black"
      onEnquire={onEnquire}
    />
  );
}

export function YogaWellnessSection({ onEnquire }: SingleServiceSectionProps) {
  return (
    <ServiceFeatureSection
      service={DETAILED_SERVICES.yogaWellness}
      imagePosition="right"
      surface="secondary"
      onEnquire={onEnquire}
    />
  );
}

export function ZumbaSection({ onEnquire }: SingleServiceSectionProps) {
  return (
    <ServiceFeatureSection
      service={DETAILED_SERVICES.zumbaDance}
      imagePosition="left"
      surface="black"
      onEnquire={onEnquire}
    />
  );
}

export function HIITSection({ onEnquire }: SingleServiceSectionProps) {
  return (
    <ServiceFeatureSection
      service={DETAILED_SERVICES.hiitTraining}
      imagePosition="right"
      surface="secondary"
      onEnquire={onEnquire}
    />
  );
}
