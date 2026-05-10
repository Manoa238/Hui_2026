import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps, Animated } from 'react-native';

interface InputFieldProps extends TextInputProps {
  label: string;
  icon?: React.ReactNode;
}

export const InputField = ({ label, icon, ...props }: InputFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[
        styles.inputWrapper, 
        isFocused && styles.inputWrapperFocused 
      ]}>
        {icon && <View style={styles.icon}>{icon}</View>}
        <TextInput 
          placeholderTextColor="#BDBDBD"
          style={styles.input} 
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props} 
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    width: '100%',
  },
  label: {
    fontSize: 14,
    color: '#132436',
    opacity: 0.7,
    marginBottom: 8,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2ECEC', 
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0', 
  },
  inputWrapperFocused: {
    borderColor: '#E05A29', 
    backgroundColor: '#FFFFFF', 
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#132436',
    fontWeight: '500',
  },
});