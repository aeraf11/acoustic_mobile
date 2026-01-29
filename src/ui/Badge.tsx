import React from 'react';
import {View,Text} from 'react-native';
export default function Badge({value}:{value:number}){if(!value)return null;return <View style={{minWidth:18,height:18,paddingHorizontal:5,borderRadius:9,alignItems:'center',justifyContent:'center',backgroundColor:'black'}}><Text style={{color:'white',fontSize:12,fontWeight:'600'}}>{value}</Text></View>;}
