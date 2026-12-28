{
  description = "dev shell";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { nixpkgs, ... }:
    let
      pkgs = nixpkgs.legacyPackages.x86_64-linux;
      node = "nodejs_22";
    in {
      devShells.x86_64-linux.default = pkgs.mkShell {
        packages = [
          # node version should match what's in package.json
          pkgs.${node}
          (pkgs.yarn.override { nodejs = pkgs.${node}; })
        ];
      };
    };
}
