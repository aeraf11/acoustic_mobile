import React from 'react';
import {View,Text,Pressable} from 'react-native';
export default function ErrorState({message,onRetry}:{message:string;onRetry?:()=>void}){return <View style={{padding:16}}><Text style={{fontSize:16,marginBottom:8}}>Something went wrong</Text><Text style={{opacity:0.75,marginBottom:12}}>{message}</Text>{onRetry?<Pressable onPress={onRetry} style={{paddingVertical:10}}><Text style={{fontSize:16}}>Retry</Text></Pressable>:null}</View>;}
