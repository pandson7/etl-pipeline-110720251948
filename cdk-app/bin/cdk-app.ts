#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { EtlPipelineStack110720251948 } from '../lib/cdk-app-stack';

const app = new cdk.App();
new EtlPipelineStack110720251948(app, 'EtlPipelineStack110720251948', {});
