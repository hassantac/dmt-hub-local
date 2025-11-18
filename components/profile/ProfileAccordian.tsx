import {
  AccordianIconSVG,
  BreifCaseProfileIconSVG,
  ContractProfileIconSVG,
  DivisionProfileIconSVG,
  DOBProfileIconSVG,
  EntityProfileIconSVG,
  GenderProfileIconSVG,
  GradeProfileIconSVG,
  MarriedProfileIconSVG,
  MobileProfileIconSVG,
  NationalityProfileIconSVG,
  OrganizationChartIconSVG,
  PersonalInfoIconSVG,
  SectionProfileIconSVG,
  SectorProfileIconSVG,
} from 'assets/icons';
import { includes, reject } from 'lodash';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useGlobalState from 'states/global.state';
import { Circle, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

export function ProfileAccordian() {
  const { user } = useGlobalState();
  const [opened, setOpened] = useState<string[]>([]);
  const [t] = useTranslation();

  const accordionList = useMemo(
    () => [
      {
        id: 'a',
        icon: <PersonalInfoIconSVG />,
        title: t('profile.personalInfo'),
        children: [
          {
            id: 'a1',
            icon: <DOBProfileIconSVG />,
            title: t('profile.dob'),
            value: user?.dob
              ? dMoment(user?.dob).format('DD MMM YYYY')
              : '-- -- --',
          },
          {
            id: 'a2',
            icon: <GenderProfileIconSVG />,
            title: t('profile.gender'),
            value: user?.genderEn ?? '-- --',
          },
          {
            id: 'a3',
            icon: <MarriedProfileIconSVG />,
            title: t('profile.maritalStatus'),
            value: user?.maritalStatusEn ?? '-- --',
          },
          {
            id: 'a4',
            icon: <NationalityProfileIconSVG />,
            title: t('profile.nationality'),
            value: user?.nationalityEn ?? '-- --',
          },
        ],
      },
      {
        id: 'b',
        icon: <PersonalInfoIconSVG />,
        title: t('profile.employmentDetails'),
        children: [
          {
            id: 'b1',
            icon: <DOBProfileIconSVG />,
            title: t('profile.hiringDate'),
            value: user?.hireDate
              ? dMoment(user?.hireDate).format('DD MMM YYYY')
              : ' -- --',
          },
          {
            id: 'b2',
            icon: <MobileProfileIconSVG />,
            title: t('profile.mobileNumber'),
            value: user?.mobile,
          },
          {
            id: 'b3',
            icon: <ContractProfileIconSVG />,
            title: t('profile.contractType'),
            value: user?.contractTypeEn ?? '-- --',
          },
          {
            id: 'b4',
            icon: <GradeProfileIconSVG />,
            title: t('profile.grade'),
            value: user?.gradeEn ?? '--',
          },
          {
            id: 'b5',
            fullWidth: true,
            icon: <BreifCaseProfileIconSVG />,
            title: t('profile.jobTitle'),
            value: user?.title,
          },
        ],
      },
      {
        id: 'c',
        icon: <OrganizationChartIconSVG />,
        title: t('profile.organizationChart'),
        children: [
          {
            id: 'c1',
            fullWidth: true,
            icon: <EntityProfileIconSVG />,
            title: t('profile.entity'),
            value: user?.organization?.orgNameEn,
          },
          {
            id: 'c2',
            fullWidth: true,
            icon: <SectorProfileIconSVG />,
            title: t('profile.sector'),
            value: user?.sector?.sectorNameEn,
          },
          {
            id: 'c3',
            fullWidth: true,
            icon: <DivisionProfileIconSVG />,
            title: t('profile.division'),
            value: user?.division?.divisionNameEn,
          },
          {
            id: 'c4',
            fullWidth: true,
            icon: <SectionProfileIconSVG />,
            title: t('profile.section'),
            value: user?.section?.sectionNameEn,
          },
        ],
      },
    ],
    [user]
  );

  return (
    <>
      {accordionList.map(val => (
        <YStack key={val.id} mb='$14' px='$16' br='$3' bw='$1' boc='#e8e8e8'>
          <XStack
            w='100%'
            ai='center'
            jc='space-between'
            gap='$12'
            py='$14'
            onPress={() => {
              if (includes(opened, val.id)) {
                setOpened(reject(opened, v => v === val.id));
              } else {
                setOpened([...opened, val.id]);
              }
            }}
          >
            <XStack ai='center' gap='$12'>
              {val.icon}
              <Typography size='$13' $lgMobiles={{ fontSize: '$16' }} medium>
                {val.title}
              </Typography>
            </XStack>
            <Circle
              animation='quick'
              rotate={includes(opened, val.id) ? '90deg' : '0deg'}
            >
              <AccordianIconSVG />
            </Circle>
          </XStack>
          {includes(opened, val.id) && (
            <XStack
              w='100%'
              ai='center'
              flexWrap='wrap'
              pt='$16'
              pb='$11'
              animation='lazy'
            >
              {val.children?.map(child => (
                <XStack
                  key={child.id}
                  w={child?.fullWidth ? '100%' : '50%'}
                  gap='$12'
                  ai='center'
                  paddingEnd='$16'
                  mb='$20'
                  $lgMobiles={{ mb: '$24' }}
                >
                  {child.icon}
                  <YStack f={1} gap='$4'>
                    <Typography
                      size='$12'
                      $lgMobiles={{
                        fontSize: '$14',
                      }}
                      color='#797979'
                    >
                      {child.title}
                    </Typography>
                    <Typography
                      size='$12'
                      $lgMobiles={{ fontSize: '$15' }}
                      medium
                      color='#000000'
                    >
                      {child.value}
                    </Typography>
                  </YStack>
                </XStack>
              ))}
            </XStack>
          )}
        </YStack>
      ))}
    </>
  );
}
