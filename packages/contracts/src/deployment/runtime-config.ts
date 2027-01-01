import { Schema } from 'effect';
import { GitCommit } from './contracts.js';

export const AppEnvironment = Schema.Literals(['development', 'staging', 'production']);
export type AppEnvironment = typeof AppEnvironment.Type;

export const PublicRuntimeConfig = Schema.Struct({
  appEnvironment: AppEnvironment,
  commit: Schema.NullOr(GitCommit),
  githubRepositoryUrl: Schema.NullOr(Schema.String),
});
export type PublicRuntimeConfig = typeof PublicRuntimeConfig.Type;
