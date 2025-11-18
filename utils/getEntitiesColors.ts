export const entitiesOptions = [
  { value: '1', label: 'ADM' },
  { value: '2', label: 'AAM' },
  { value: '3', label: 'DRM' },
  { value: '4', label: 'DMT' },
  { value: '5', label: 'ITC' },
  { value: '12', label: 'ADREC' },
  { value: '13U', label: 'ADPIC' },
];

export const EntityColorPicker = {
  DMT: '#445C5C',
  ADM: '#287DB3',
  AAM: '#869339',
  DRM: '#CC9C50',
  ITC: '#016064',
  ADQCC: '#8B7346',
  ADWMC: '#65A652',
  ADCMC: '#7D9198',
  DZFC: '#A58F67',
  ZHO: '#B7A984',
  ADCDA: '#B7892A',
  ADREC: '#011A34',
  ADPIC: '#4F7C9C',
};

export const getEntityNameAndColor = (entityId: string) => {
  const entity = entitiesOptions.find(e => e.value === entityId);
  if (entity) {
    return {
      name: entity.label,
      color:
        EntityColorPicker[entity.label as keyof typeof EntityColorPicker] ||
        '#287DB3',
    };
  }
  return { name: '', color: '' };
};
