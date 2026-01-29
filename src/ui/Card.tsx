import React from 'react';
import {View} from 'react-native';
export default function Card({children}:{children:React.ReactNode}){return <View style={{borderRadius:16,borderWidth:1,borderColor:'rgba(0,0,0,0.08)',padding:12,backgroundColor:'white'}}>{children}</View>;}
