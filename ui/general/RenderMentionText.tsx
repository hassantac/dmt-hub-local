import { FC } from 'react';
import {
  parseValue,
  Part,
  PartType,
  isMentionPartType,
} from 'react-native-controlled-mentions';
import Typography, {
  TypographyProps,
  TypographyTextProps,
} from 'ui/typography';

interface IPropTypes extends TypographyProps {
  value: string;
  partTypes: PartType[];
  MentionTextProps?: TypographyTextProps;
}

const RenderMentionedText: FC<IPropTypes> = ({
  value,
  partTypes,
  MentionTextProps = {},
  ...props
}) => {
  const { parts } = parseValue(value, partTypes);

  const renderPart = (part: Part, index: number) => {
    if (!part.partType) {
      return (
        <Typography key={index} {...props}>
          {part.text}
        </Typography>
      );
    }

    if (isMentionPartType(part.partType)) {
      return (
        <Typography
          key={`${index}-${part.data?.trigger}`}
          {...props}
          col='#242535'
          {...MentionTextProps}
        >
          {part.text}
        </Typography>
      );
    }

    return (
      <Typography key={`${index}-pattern`} {...props}>
        {part.text}
      </Typography>
    );
  };

  return <Typography {...props}>{parts.map(renderPart)}</Typography>;
};

export default RenderMentionedText;
