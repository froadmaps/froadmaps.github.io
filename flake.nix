{
    inputs = {
        nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
        flake-utils.url = "github:numtide/flake-utils";
    };

    outputs = { self, nixpkgs, flake-utils }:
        flake-utils.lib.eachDefaultSystem (system:
        let
            pkgs = import nixpkgs { inherit system; };
        in
        {
            devShells.default = pkgs.mkShell {
                name = "froadmap-dev";

                packages = with pkgs; [
                    nodejs_22
                    typescript
                    typescript-language-server
                    git
                    jq
                ];

                shellHook = ''
                    export PATH="$PWD/node_modules/.bin:$PATH"
                    echo "froadmap devShell ready — Node $(node -v), npm $(npm -v)"
                '';
            };
        });
}
