import { Platform, ToastAndroid, Alert } from "react-native";

export function toast(message: string, title = "Info") {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert(title, message);
  }
}
