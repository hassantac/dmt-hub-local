import { FC, ReactNode } from "react";
import { UseFormReturn, FormProvider as HForm } from "react-hook-form";
import { Form, FormProps } from "tamagui";

interface PropsType {
  children: ReactNode;
  methods: UseFormReturn<any>;
  onSubmit?: VoidFunction;
  formProps?: FormProps;
}

const FormProvider: FC<PropsType> = ({
  children,
  methods,
  onSubmit = () => {},
  formProps = {},
}) => {
  return (
    <HForm {...methods}>
      <Form flexGrow={1} {...formProps} onSubmit={onSubmit}>
        {children}
      </Form>
    </HForm>
  );
};

export default FormProvider;

export const FormSubmitter: FC<{ children: ReactNode }> = ({ children }) => {
  return <Form.Trigger asChild>{children}</Form.Trigger>;
};
